import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRecipe } from "../context/RecipeContext";

function RecipeCard({ recipe, isSaved = false, showOpenHint = false }) {
  const navigate = useNavigate();
  const { saveRecipe, deleteSavedRecipe } = useRecipe();
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(Boolean(recipe._id));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (e) => {
    e.stopPropagation();
    if (saving || justSaved) return;
    setSaving(true);
    try {
      await saveRecipe(recipe);
      setJustSaved(true);
    } catch {
      /* toast is handled in context */
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteSavedRecipe(recipe._id);
      if (!showOpenHint) {
        navigate("/saved");
      }
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const handleView = () => {
    if (isSaved && showOpenHint && recipe._id) {
      navigate(`/saved/${recipe._id}`);
    }
  };

  return (
    <div
      className={`recipe-card${isSaved && showOpenHint ? " clickable" : ""}`}
      onClick={handleView}
    >
      <div className="recipe-card-header">
        <h3>{recipe.title}</h3>
        {recipe.difficulty && (
          <span className={`difficulty-badge ${recipe.difficulty.toLowerCase()}`}>
            {recipe.difficulty}
          </span>
        )}
      </div>

      <div className="recipe-card-meta">
        {recipe.prepTime && <span>Prep: {recipe.prepTime}</span>}
        {recipe.cookTime && <span>Cook: {recipe.cookTime}</span>}
        {recipe.servings && <span>Servings: {recipe.servings}</span>}
        {showOpenHint && recipe.ingredients?.length > 0 && (
          <span>{recipe.ingredients.length} ingredients</span>
        )}
      </div>

      {recipe.dietaryTags && recipe.dietaryTags.length > 0 && (
        <div className="recipe-tags">
          {recipe.dietaryTags.map((tag, i) => (
            <span key={i} className="diet-tag">{tag}</span>
          ))}
        </div>
      )}

      <div className="recipe-card-actions">
        {isSaved ? (
          <div className="delete-action-group" onClick={(e) => e.stopPropagation()}>
            {confirmDelete ? (
              <>
                <button
                  type="button"
                  className="delete-btn confirm"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Confirm Delete"}
                </button>
                <button
                  type="button"
                  className="secondary-btn compact"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                className="delete-btn"
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            className={`save-btn${justSaved ? " saved" : ""}`}
            onClick={handleSave}
            disabled={saving || justSaved}
          >
            {saving ? "Saving..." : justSaved ? "✓ Saved" : "Save Recipe"}
          </button>
        )}

        {isSaved && showOpenHint && (
          <span className="card-cta-link">
            Open recipe <span aria-hidden="true">&rarr;</span>
          </span>
        )}
      </div>
    </div>
  );
}

export default RecipeCard;
