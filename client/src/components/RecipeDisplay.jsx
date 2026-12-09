import { useState, useEffect } from "react";
import RecipeCard from "./RecipeCard";
import { useRecipe } from "../context/RecipeContext";

function parseBaseServings(servingsText) {
  const match = String(servingsText || "").match(/\d+(\.\d+)?/);
  const parsed = match ? Number(match[0]) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function formatScaledNumber(num) {
  const rounded = Math.round(num * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded).replace(/\.0+$/, "");
}

function scaleQuantity(quantity, factor) {
  if (!quantity || factor === 1) return quantity;
  // Scale leading fraction (e.g. "1/2 cup") or decimal/integer (e.g. "2 tbsp")
  const fracMatch = quantity.match(/^(\d+)\s*\/\s*(\d+)(.*)$/);
  if (fracMatch) {
    const value = (Number(fracMatch[1]) / Number(fracMatch[2])) * factor;
    return `${formatScaledNumber(value)}${fracMatch[3]}`;
  }
  const numMatch = quantity.match(/^(\d+(?:\.\d+)?)(.*)$/);
  if (numMatch) {
    const value = Number(numMatch[1]) * factor;
    return `${formatScaledNumber(value)}${numMatch[2]}`;
  }
  return quantity;
}

function formatSeconds(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function RecipeDisplay({ recipe, isSaved = false }) {
  const { showToast } = useRecipe();
  const baseServings = parseBaseServings(recipe?.servings);
  const [servingsCount, setServingsCount] = useState(baseServings || 1);
  const [checkedIngredients, setCheckedIngredients] = useState(() => new Set());
  const [completedSteps, setCompletedSteps] = useState(() => new Set());
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Resetting state happens automatically via `key` on RecipeDisplay when recipe changes

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          showToast("Kitchen timer finished!");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, showToast]);

  if (!recipe) return null;

  const scaleFactor = baseServings ? servingsCount / baseServings : 1;
  const totalIngredients = recipe.ingredients?.length || 0;
  const totalSteps = recipe.instructions?.length || 0;
  const stepProgress = totalSteps > 0 ? Math.round((completedSteps.size / totalSteps) * 100) : 0;

  const toggleIngredient = (idx) => {
    setCheckedIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleStep = (idx) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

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

  const startPresetTimer = (minutes) => {
    setTimerSeconds(minutes * 60);
    setTimerRunning(true);
  };

  return (
    <div className="recipe-display">
      <RecipeCard recipe={recipe} isSaved={isSaved} />

      <div className="recipe-toolbar">
        <div className="kitchen-timer">
          <span className="timer-label">Kitchen Timer</span>
          <span className={`timer-readout${timerRunning ? " running" : ""}`}>
            {formatSeconds(timerSeconds)}
          </span>
          <div className="timer-presets">
            {[5, 10, 15].map((m) => (
              <button
                key={m}
                type="button"
                className="timer-chip"
                onClick={() => startPresetTimer(m)}
              >
                {m}m
              </button>
            ))}
            <button
              type="button"
              className="timer-chip"
              onClick={() => setTimerSeconds((s) => s + 60)}
            >
              +1m
            </button>
            {timerSeconds > 0 && (
              <>
                <button
                  type="button"
                  className="timer-chip accent"
                  onClick={() => setTimerRunning((r) => !r)}
                >
                  {timerRunning ? "Pause" : "Start"}
                </button>
                <button
                  type="button"
                  className="timer-chip"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSeconds(0);
                  }}
                >
                  Reset
                </button>
              </>
            )}
          </div>
        </div>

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
                  onClick={() => toggleIngredient(i)}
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
                  onClick={() => toggleStep(i)}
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
            {["calories", "protein", "carbs", "fat", "fiber"].map((key) => (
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
