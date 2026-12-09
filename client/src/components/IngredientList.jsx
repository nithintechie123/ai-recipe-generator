import { useState } from "react";
import { useRecipe } from "../context/RecipeContext";

const QUICK_PANTRY_ITEMS = [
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

function IngredientList() {
  const { ingredients, setIngredients } = useRecipe();
  const [newIngredient, setNewIngredient] = useState("");

  const addIngredientsFromInput = (rawText) => {
    const items = rawText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (items.length === 0) return;

    setIngredients((prev) => {
      const existingLower = new Set(prev.map((i) => i.toLowerCase()));
      const next = [...prev];
      for (const item of items) {
        if (!existingLower.has(item.toLowerCase())) {
          existingLower.add(item.toLowerCase());
          next.push(item);
        }
      }
      return next;
    });
  };

  const addIngredient = () => {
    addIngredientsFromInput(newIngredient);
    setNewIngredient("");
  };

  const toggleQuickItem = (item) => {
    const lower = item.toLowerCase();
    const exists = ingredients.some((i) => i.toLowerCase() === lower);
    if (exists) {
      setIngredients((prev) => prev.filter((i) => i.toLowerCase() !== lower));
    } else {
      setIngredients((prev) => [...prev, item]);
    }
  };

  const removeIngredient = (index) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addIngredient();
    }
  };

  return (
    <div className="ingredient-list">
      <div className="section-header-row">
        <div>
          <span className="eyebrow-tag">Pantry &amp; Basket</span>
          <h3>
            {ingredients.length > 0 ? "Detected & Selected Ingredients" : "Or Add Ingredients Manually"}
          </h3>
        </div>
        <div className="header-actions-inline">
          {ingredients.length > 0 && (
            <>
              <span className="count-pill">{ingredients.length} selected</span>
              <button
                type="button"
                className="text-action-btn"
                onClick={() => setIngredients([])}
              >
                Clear all
              </button>
            </>
          )}
        </div>
      </div>

      {ingredients.length > 0 && (
        <div className="ingredient-tags">
          {ingredients.map((ingredient, index) => (
            <span key={`${ingredient}-${index}`} className="ingredient-tag">
              <span>{ingredient}</span>
              <button
                type="button"
                className="remove-btn"
                onClick={() => removeIngredient(index)}
                aria-label={`Remove ${ingredient}`}
              >
                &times;
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="add-ingredient">
        <input
          type="text"
          value={newIngredient}
          onChange={(e) => setNewIngredient(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type ingredients (comma-separated, e.g. tofu, corn, basil)..."
          className="ingredient-input"
        />
        <button
          type="button"
          onClick={addIngredient}
          disabled={!newIngredient.trim()}
          className="add-btn"
        >
          Add
        </button>
      </div>

      <div className="quick-pantry">
        <span className="quick-pantry-label">Quick add:</span>
        <div className="quick-pantry-chips">
          {QUICK_PANTRY_ITEMS.map((item) => {
            const isAdded = ingredients.some(
              (i) => i.toLowerCase() === item.toLowerCase()
            );
            return (
              <button
                key={item}
                type="button"
                className={`quick-chip${isAdded ? " added" : ""}`}
                onClick={() => toggleQuickItem(item)}
              >
                <span>{isAdded ? "✓" : "+"}</span> {item}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default IngredientList;
