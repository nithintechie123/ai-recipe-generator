import { useState } from "react";
import RecipeCard from "./RecipeCard";
import KitchenTimer from "./KitchenTimer";
import { useRecipe } from "../context/RecipeContext";
import { NUTRITION_KEYS } from "../constants/recipeOptions";
import { parseBaseServings, scaleQuantity } from "../utils/recipeFormatting";

function toggleIndexInSet(prevSet, index) {
  const next = new Set(prevSet);
  if (next.has(index)) next.delete(index);
  else next.add(index);
  return next;
}

function RecipeDisplay({ recipe, isSaved = false }) {
  const { showToast } = useRecipe();
  const baseServings = parseBaseServings(recipe?.servings);
  const [servingsCount, setServingsCount] = useState(baseServings || 1);
  const [checkedIngredients, setCheckedIngredients] = useState(() => new Set());
  const [completedSteps, setCompletedSteps] = useState(() => new Set());

  if (!recipe) return null;

  const scaleFactor = baseServings ? servingsCount / baseServings : 1;
  const totalIngredients = recipe.ingredients?.length || 0;
  const totalSteps = recipe.instructions?.length || 0;
  const stepProgress = totalSteps > 0 ? Math.round((completedSteps.size / totalSteps) * 100) : 0;

  const handleCopyIngredients = async () => {
    const lines = (recipe.ingredients || []).map((ing) => {
      const qty = scaleQuantity(ing.quantity, scaleFactor);
      return qty ? `- ${ing.name} (${qty})` : `- ${ing.name}`;
    });
    try {
      await navigator.clipboard.writeText(`${recipe.title}\n\nIngredients:\n${lines.join("\n")}`);
      showToast("Shopping list copied to clipboard!");
    } catch {
      showToast("Could not access clipboard", "error");
    }
  };

  return (
    <div className="recipe-display">
      <RecipeCard recipe={recipe} isSaved={isSaved} />

      <div className="recipe-toolbar">
        <KitchenTimer />
        <button
          type="button"
          className="secondary-btn compact print-hide"
          onClick={() => window.print()}
        >
          Print Recipe
        </button>
      </div>

      <div className="recipe-section">
        <div className="section-header-row">
          <div>
            <h3>Ingredients</h3>
            <p className="section-helper">
              Click items to check them off ({checkedIngredients.size}/{totalIngredients} gathered)
            </p>
          </div>

          <div className="header-actions-inline">
            {baseServings && (
              <div className="servings-scaler" aria-label="Scale servings">
                <span>Servings:</span>
                <button
                  type="button"
                  className="scaler-btn"
                  onClick={() => setServingsCount((s) => Math.max(1, s - 1))}
                  aria-label="Decrease servings"
                >
                  -
                </button>
                <strong>{servingsCount}</strong>
                <button
                  type="button"
                  className="scaler-btn"
                  onClick={() => setServingsCount((s) => s + 1)}
                  aria-label="Increase servings"
                >
                  +
                </button>
              </div>
            )}
            <button
              type="button"
              className="secondary-btn compact print-hide"
              onClick={handleCopyIngredients}
            >
              Copy List
            </button>
          </div>
        </div>

        <ul className="ingredients-checklist">
          {recipe.ingredients?.map((ing, i) => {
            const checked = checkedIngredients.has(i);
            const scaledQty = scaleQuantity(ing.quantity, scaleFactor);
            return (
              <li key={i}>
                <button
                  type="button"
                  className={`ingredient-check-item${checked ? " checked" : ""}`}
                  onClick={() => setCheckedIngredients((prev) => toggleIndexInSet(prev, i))}
                >
                  <span className="check-box" aria-hidden="true">
                    {checked ? "✓" : ""}
                  </span>
                  <span className="ing-name">{ing.name}</span>
                  {scaledQty && <span className="ing-quantity">{scaledQty}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="recipe-section">
        <div className="section-header-row">
          <div>
            <h3>Step-by-Step Instructions</h3>
            <p className="section-helper">
              Click a step to mark it complete ({completedSteps.size}/{totalSteps} done)
            </p>
          </div>
          <span className="count-pill">{stepProgress}%</span>
        </div>

        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${stepProgress}%` }} />
        </div>

        <ol className="instructions-list">
          {recipe.instructions?.map((inst, i) => {
            const done = completedSteps.has(i);
            return (
              <li key={i}>
                <button
                  type="button"
                  className={`instruction-step interactive${done ? " completed" : ""}`}
                  onClick={() => setCompletedSteps((prev) => toggleIndexInSet(prev, i))}
                >
                  <div className="step-header">
                    <span className="step-number">Step {inst.step}</span>
                    <span className="step-status-pill">
                      {done ? "✓ Completed" : "Mark done"}
                    </span>
                  </div>
                  <p>{inst.description}</p>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {recipe.nutrition && (
        <div className="recipe-section">
          <h3>Nutritional Information</h3>
          <div className="nutrition-grid">
            {NUTRITION_KEYS.map((key) => (
              <div key={key} className="nutrition-item">
                <span className="nutrition-label">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
                <span className="nutrition-value">{recipe.nutrition[key]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {recipe.servingSuggestions && recipe.servingSuggestions.length > 0 && (
        <div className="recipe-section">
          <h3>Serving Suggestions</h3>
          <ul className="suggestions-list">
            {recipe.servingSuggestions.map((suggestion, i) => (
              <li key={i}>{suggestion}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default RecipeDisplay;
