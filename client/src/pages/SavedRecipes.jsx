import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useRecipe } from "../context/RecipeContext";
import { DIETARY_TAGS, DIFFICULTY_LEVELS } from "../constants/recipeOptions";
import RecipeCard from "../components/RecipeCard";
import Loader from "../components/Loader";

function SavedRecipes() {
  const navigate = useNavigate();
  const { savedRecipes, fetchSavedRecipes, loading } = useRecipe();
  const [filterDiet,       setFilterDiet]       = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("");
  const [searchTerm,       setSearchTerm]       = useState("");

  useEffect(() => { fetchSavedRecipes(); }, [fetchSavedRecipes]);

  const filteredRecipes = useMemo(() => {
    return savedRecipes.filter((recipe) => {
      const matchesDiet       = !filterDiet       || recipe.dietaryTags?.includes(filterDiet);
      const matchesDifficulty = !filterDifficulty || recipe.difficulty === filterDifficulty;
      const matchesSearch     = !searchTerm       || recipe.title.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesDiet && matchesDifficulty && matchesSearch;
    });
  }, [savedRecipes, filterDiet, filterDifficulty, searchTerm]);

  const hasActiveFilters = Boolean(filterDiet || filterDifficulty || searchTerm);

  const resetFilters = () => {
    setFilterDiet("");
    setFilterDifficulty("");
    setSearchTerm("");
  };

  if (loading) return <Loader message="Loading saved recipes..." />;

  return (
    <div className="saved-recipes-page">
      <div className="section-header-row">
        <div>
          <span className="eyebrow-tag">Your Cookbook</span>
          <h2>Saved Recipes</h2>
        </div>
        {savedRecipes.length > 0 && (
          <span className="count-pill">
            {filteredRecipes.length} of {savedRecipes.length} saved
          </span>
        )}
      </div>

      <div className="filters-bar">
        <div className="search-input-wrap">
          <input
            type="text"
            placeholder="Search saved recipes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchTerm("")}
              aria-label="Clear search"
            >
              &times;
            </button>
          )}
        </div>
        <select value={filterDiet} onChange={(e) => setFilterDiet(e.target.value)} className="filter-select">
          <option value="">All Diets</option>
          {DIETARY_TAGS.map((diet) => (
            <option key={diet.value} value={diet.value}>{diet.label}</option>
          ))}
        </select>
        <select value={filterDifficulty} onChange={(e) => setFilterDifficulty(e.target.value)} className="filter-select">
          <option value="">All Difficulties</option>
          {DIFFICULTY_LEVELS.map((level) => (
            <option key={level} value={level}>{level}</option>
          ))}
        </select>
        {hasActiveFilters && (
          <button type="button" className="secondary-btn compact" onClick={resetFilters}>
            Reset
          </button>
        )}
      </div>

      {filteredRecipes.length === 0 ? (
        <div className="empty-state">
          <p>
            {savedRecipes.length === 0
              ? "No saved recipes yet. Generate and save your first recipe!"
              : "No recipes match your current filters."}
          </p>
          {savedRecipes.length === 0 ? (
            <button type="button" className="primary-btn" onClick={() => navigate("/")}>
              Create a Recipe
            </button>
          ) : (
            <button type="button" className="secondary-btn" onClick={resetFilters}>
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="recipes-grid">
          {filteredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe._id}
              recipe={recipe}
              isSaved={true}
              showOpenHint={true}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default SavedRecipes;
