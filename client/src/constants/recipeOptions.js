export const DIETARY_OPTIONS = [
  { value: "",             label: "No Preference", icon: "✨" },
  { value: "vegan",        label: "Vegan",         icon: "🌱" },
  { value: "vegetarian",   label: "Vegetarian",    icon: "🥗" },
  { value: "keto",         label: "Keto",          icon: "🥑" },
  { value: "gluten-free",  label: "Gluten-Free",   icon: "🌾" },
  { value: "dairy-free",   label: "Dairy-Free",    icon: "🥥" },
  { value: "low-carb",     label: "Low Carb",      icon: "⚡" },
  { value: "high-protein", label: "High Protein",  icon: "💪" },
  { value: "paleo",        label: "Paleo",         icon: "🔥" },
];

export const DIETARY_TAGS = DIETARY_OPTIONS.filter((opt) => opt.value !== "");

export const DIFFICULTY_LEVELS = ["Easy", "Medium", "Hard"];

export const NUTRITION_KEYS = ["calories", "protein", "carbs", "fat", "fiber"];

export const QUICK_PANTRY_ITEMS = [
  "Eggs",
  "Tomatoes",
  "Garlic",
  "Onion",
  "Chicken breast",
  "Rice",
  "Pasta",
  "Spinach",
  "Cheese",
  "Avocado",
];
