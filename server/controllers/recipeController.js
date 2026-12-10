const mongoose = require("mongoose");
const Recipe = require("../models/Recipe");
const {
  extractErrorMessage,
  detectIngredientsFromImage,
  generateStructuredJson,
  buildRecipePrompt,
  buildSuggestionsPrompt,
} = require("../utils/recipeAI");

/**
 * POST /api/recipes/analyze
 * Detects visible ingredients or dish components from an uploaded image.
 */
const analyzeImage = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image file uploaded" });
  }

  try {
    const result = await detectIngredientsFromImage(req.file.buffer, req.file.mimetype);
    return res.json(result);
  } catch (error) {
    console.error("Image analysis error:", error);
    return res
      .status(error?.status || 500)
      .json({ error: extractErrorMessage(error, "Failed to analyze image") });
  }
};

/**
 * POST /api/recipes/generate
 * Generates a full recipe from an ingredient list and optional dietary preference.
 */
const generateRecipe = async (req, res) => {
  const { ingredients, dietaryPreference } = req.body;
  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    return res.status(400).json({ error: "Ingredients are required" });
  }

  try {
    const prompt = buildRecipePrompt(ingredients, dietaryPreference);
    const recipe = await generateStructuredJson(prompt, { maxTokens: 2048 });
    if (!recipe) {
      return res.status(500).json({ error: "Failed to parse recipe" });
    }

    recipe.detectedIngredients = ingredients;
    return res.json({ recipe });
  } catch (error) {
    console.error("Recipe generation error:", error);
    return res
      .status(error?.status || 500)
      .json({ error: extractErrorMessage(error, "Failed to generate recipe") });
  }
};

/**
 * POST /api/recipes/suggestions
 * Suggests 3 recipe concepts for the provided ingredients and dietary preference.
 */
const generateMultipleRecipes = async (req, res) => {
  const { ingredients, dietaryPreference } = req.body;
  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    return res.status(400).json({ error: "Ingredients are required" });
  }

  try {
    const prompt = buildSuggestionsPrompt(ingredients, dietaryPreference);
    const suggestions = await generateStructuredJson(prompt, {
      expectArray: true,
      maxTokens: 1024,
    });
    if (!Array.isArray(suggestions)) {
      return res.status(500).json({ error: "Failed to parse suggestions" });
    }

    return res.json({ suggestions });
  } catch (error) {
    console.error("Multiple recipe error:", error);
    return res
      .status(error?.status || 500)
      .json({ error: extractErrorMessage(error, "Failed to generate suggestions") });
  }
};

/**
 * POST /api/recipes/save
 * Persists a generated recipe document in MongoDB.
 */
const saveRecipe = async (req, res) => {
  try {
    const saved = await new Recipe(req.body).save();
    return res.status(201).json(saved);
  } catch (error) {
    console.error("Save recipe error:", error);
    return res.status(500).json({ error: "Failed to save recipe" });
  }
};

/**
 * GET /api/recipes/saved
 * Returns saved recipes filtered by optional diet, difficulty, and title search.
 */
const getSavedRecipes = async (req, res) => {
  try {
    const { diet, difficulty, search } = req.query;
    const filter = {};

    if (diet) filter.dietaryTags = diet;
    if (difficulty) filter.difficulty = difficulty;
    if (search) filter.title = { $regex: search, $options: "i" };

    const recipes = await Recipe.find(filter).sort({ createdAt: -1 });
    return res.json(recipes);
  } catch (error) {
    console.error("Get recipes error:", error);
    return res.status(500).json({ error: "Failed to fetch recipes" });
  }
};

/**
 * GET /api/recipes/saved/:id
 * Fetches a single saved recipe by MongoDB ObjectId.
 */
const getRecipeById = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: "Recipe not found" });
  }

  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ error: "Recipe not found" });
    }
    return res.json(recipe);
  } catch (error) {
    console.error("Get recipe error:", error);
    return res.status(500).json({ error: "Failed to fetch recipe" });
  }
};

/**
 * DELETE /api/recipes/saved/:id
 * Deletes a saved recipe by MongoDB ObjectId.
 */
const deleteRecipe = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: "Recipe not found" });
  }

  try {
    const recipe = await Recipe.findByIdAndDelete(req.params.id);
    if (!recipe) {
      return res.status(404).json({ error: "Recipe not found" });
    }
    return res.json({ message: "Recipe deleted successfully" });
  } catch (error) {
    console.error("Delete recipe error:", error);
    return res.status(500).json({ error: "Failed to delete recipe" });
  }
};

module.exports = {
  analyzeImage,
  generateRecipe,
  generateMultipleRecipes,
  saveRecipe,
  getSavedRecipes,
  getRecipeById,
  deleteRecipe,
};
