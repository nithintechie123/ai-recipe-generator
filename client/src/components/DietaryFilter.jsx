import { useRecipe } from "../context/RecipeContext";
import { DIETARY_OPTIONS } from "../constants/recipeOptions";

function DietaryFilter() {
  const { dietaryPreference, setDietaryPreference } = useRecipe();

  return (
    <div className="dietary-filter">
      <div>
        <span className="eyebrow-tag">Step 2 · Preferences</span>
        <h3>Dietary Preference</h3>
      </div>
      <div className="filter-options" role="group" aria-label="Dietary preference">
        {DIETARY_OPTIONS.map((option) => {
          const isActive = dietaryPreference === option.value;
          return (
            <button
              key={option.value || "none"}
              type="button"
              aria-pressed={isActive}
              className={`filter-btn${isActive ? " active" : ""}`}
              onClick={() => setDietaryPreference(option.value)}
            >
              <span className="filter-icon" aria-hidden="true">{option.icon}</span>
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default DietaryFilter;
