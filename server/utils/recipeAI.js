const { groq } = require("../config/groq");

const GROQ_VISION_MODEL = process.env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b";
const GROQ_TEXT_MODEL = process.env.GROQ_TEXT_MODEL || "openai/gpt-oss-120b";

const MIME_ALIASES = {
  "image/jpg": "image/jpeg",
  "image/pjpeg": "image/jpeg",
  "image/x-png": "image/png",
};

/**
 * Normalizes legacy image MIME types into standard values accepted by Groq Vision.
 */
function normalizeMimeType(mimetype) {
  return MIME_ALIASES[mimetype] || mimetype;
}

/**
 * Extracts a readable message from Groq SDK errors, which often embed JSON strings.
 */
function extractErrorMessage(error, fallback) {
  if (error?.error?.error?.message) {
    return `${fallback}: ${error.error.error.message}`;
  }
  const match = error?.message?.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      const parsed = JSON.parse(match[0]);
      if (parsed?.error?.message) {
        return `${fallback}: ${parsed.error.message}`;
      }
    } catch {
      // Ignore malformed JSON inside error message
    }
  }
  return error?.message ? `${fallback}: ${error.message}` : fallback;
}

/**
 * Extracts and parses the first JSON object or array found in a model response.
 */
function parseJsonBlock(text, type = "object") {
  const pattern = type === "array" ? /\[[\s\S]*\]/ : /\{[\s\S]*\}/;
  const match = text.match(pattern);
  if (!match) return null;
  return JSON.parse(match[0]);
}

/**
 * Runs Groq Vision on an uploaded image buffer and returns detected ingredient names.
 */
async function detectIngredientsFromImage(buffer, mimetype) {
  const base64Image = buffer.toString("base64");
  const normalizedMime = normalizeMimeType(mimetype);

  const response = await groq.chat.completions.create({
    model: GROQ_VISION_MODEL,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: { url: `data:${normalizedMime};base64,${base64Image}` },
          },
          {
            type: "text",
            text: 'Analyze this food image carefully. Identify all visible ingredients, food items, or dishes. Return ONLY a JSON array of ingredient names. Example: ["tomato", "onion", "chicken", "rice"]. If this is a prepared dish, identify the dish name and its likely ingredients.',
          },
        ],
      },
    ],
    // Disable thinking tokens so vision extraction stays fast within max_completion_tokens
    reasoning_effort: "none",
    max_completion_tokens: 500,
  });

  const rawResponse = response.choices[0]?.message?.content || "";
  try {
    const parsed = parseJsonBlock(rawResponse, "array");
    if (Array.isArray(parsed)) {
      return { ingredients: parsed, rawResponse };
    }
  } catch {
    // Fall back to comma-splitting if the model returned non-strict JSON
  }

  const fallbackIngredients = rawResponse
    .replace(/[\[\]"]/g, "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  return { ingredients: fallbackIngredients, rawResponse };
}

/**
 * Sends a text prompt to Groq and parses the JSON payload returned by the model.
 */
async function generateStructuredJson(prompt, { expectArray = false, maxTokens = 2048 } = {}) {
  const response = await groq.chat.completions.create({
    model: GROQ_TEXT_MODEL,
    messages: [{ role: "user", content: prompt }],
    reasoning_effort: "low",
    max_completion_tokens: maxTokens,
  });

  const text = response.choices[0]?.message?.content || "";
  return parseJsonBlock(text, expectArray ? "array" : "object");
}

function buildRecipePrompt(ingredients, dietaryPreference) {
  const dietRule = dietaryPreference
    ? `The recipe MUST be ${dietaryPreference}-friendly.`
    : "";

  return `You are a professional chef and nutritionist. Based on these ingredients: ${ingredients.join(", ")}.
${dietRule}

Generate a detailed recipe in the following JSON format (return ONLY valid JSON, no markdown):
{
  "title": "Recipe Name",
  "ingredients": [{"name": "ingredient name", "quantity": "amount needed"}],
  "instructions": [{"step": 1, "description": "Step description"}],
  "nutrition": {
    "calories": "approximate calories per serving",
    "protein": "protein in grams",
    "carbs": "carbs in grams",
    "fat": "fat in grams",
    "fiber": "fiber in grams"
  },
  "servings": "number of servings",
  "prepTime": "preparation time",
  "cookTime": "cooking time",
  "difficulty": "Easy/Medium/Hard",
  "dietaryTags": ["applicable tags from: vegan, vegetarian, keto, gluten-free, dairy-free, low-carb, high-protein, paleo"],
  "servingSuggestions": ["suggestion 1", "suggestion 2"]
}`;
}

function buildSuggestionsPrompt(ingredients, dietaryPreference) {
  const dietRule = dietaryPreference
    ? `All recipes MUST be ${dietaryPreference}-friendly.`
    : "";

  return `You are a professional chef. Based on these ingredients: ${ingredients.join(", ")}.
${dietRule}

Suggest 3 different recipes that can be made. Return ONLY valid JSON array (no markdown):
[
  {
    "title": "Recipe Name",
    "description": "Brief 1-line description",
    "difficulty": "Easy/Medium/Hard",
    "cookTime": "estimated time",
    "dietaryTags": ["applicable tags"]
  }
]`;
}

module.exports = {
  extractErrorMessage,
  detectIngredientsFromImage,
  generateStructuredJson,
  buildRecipePrompt,
  buildSuggestionsPrompt,
};
