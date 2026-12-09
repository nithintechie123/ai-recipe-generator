import { useNavigate } from "react-router-dom";
import { useRecipe } from "../context/RecipeContext";
import chefMateLogo from "../assets/ChefMate.webp";
import ImageUploader from "../components/ImageUploader";
import IngredientList from "../components/IngredientList";
import DietaryFilter from "../components/DietaryFilter";
import SuggestionsList from "../components/SuggestionsList";
import Loader from "../components/Loader";

function Home() {
  const navigate = useNavigate();
  const {
    ingredients, loading, loadingAction, error, setError,
    generateRecipe, getRecipeSuggestions, suggestions,
    setRecipe, dietaryPreference, clearRecipe,
  } = useRecipe();

  const hasIngredients = ingredients.length > 0;
  const activeStep = !hasIngredients ? 1 : suggestions.length > 0 ? 3 : 2;

  const handleGenerateRecipe = async () => {
    try {
      await generateRecipe();
      navigate("/recipe");
    } catch { /* error is set in context */ }
  };

  const handleGetSuggestions = async () => {
    try {
      await getRecipeSuggestions();
    } catch { /* error is set in context */ }
  };

  const handleSelectSuggestion = async (title) => {
    try {
      const fullIngredients = [...ingredients, title];
      const recipe = await generateRecipe(fullIngredients, dietaryPreference);
      if (recipe) {
        setRecipe(recipe);
        navigate("/recipe");
      }
    } catch { /* error is set in context */ }
  };

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-brand-row">
          <div className="hero-logo-frame">
            <img src={chefMateLogo} alt="ChefMate AI Recipe Generator" className="hero-logo-img" />
          </div>
          <div className="hero-badge">ChefMate · AI Vision &amp; Culinary Studio</div>
        </div>
        <h1>What&apos;s in Your Fridge?</h1>
        <p>
          Snap or paste a photo of your ingredients—or build a basket below—and turn what you have into step-by-step recipes in seconds.
        </p>

        <div className="workflow-steps" aria-label="Recipe creation progress">
          <div className={`workflow-step${activeStep >= 1 ? " active" : ""}${hasIngredients ? " done" : ""}`}>
            <span className="step-dot">{hasIngredients ? "✓" : "1"}</span>
            <span>Add Photo or Ingredients</span>
          </div>
          <div className={`workflow-step${activeStep >= 2 ? " active" : ""}`}>
            <span className="step-dot">2</span>
            <span>Customize Diet</span>
          </div>
          <div className={`workflow-step${activeStep >= 3 ? " active" : ""}`}>
            <span className="step-dot">3</span>
            <span>Cook &amp; Save</span>
          </div>
        </div>
      </section>

      <section className="upload-section">
        <ImageUploader />
      </section>

      <section className="ingredients-section">
        <IngredientList />
      </section>

      {hasIngredients && (
        <>
          <section className="filter-section">
            <DietaryFilter />
          </section>

          <section className="action-section">
            <div className="action-summary">
              <strong>{ingredients.length}</strong> ingredient{ingredients.length === 1 ? "" : "s"} ready
              {dietaryPreference ? ` · ${dietaryPreference}` : ""}
            </div>
            <div className="action-buttons">
              {(suggestions.length > 0 || error) && (
                <button
                  type="button"
                  className="text-action-btn"
                  onClick={clearRecipe}
                  disabled={loading}
                >
                  Clear ideas
                </button>
              )}
              <button
                type="button"
                className="secondary-btn"
                onClick={handleGetSuggestions}
                disabled={loading}
              >
                {loading && loadingAction === "suggestions" ? "Brainstorming..." : "Get 3 Recipe Ideas"}
              </button>
              <button
                type="button"
                className="primary-btn"
                onClick={handleGenerateRecipe}
                disabled={loading}
              >
                {loading && loadingAction === "generate" ? "Generating Recipe..." : "Generate Full Recipe"}
              </button>
            </div>
          </section>
        </>
      )}

      {loading && loadingAction !== "analyze" && (
        <Loader
          message={
            loadingAction === "suggestions"
              ? "Brainstorming recipe ideas from your ingredients..."
              : "AI chef is crafting your recipe..."
          }
        />
      )}

      {error && (
        <div className="error-message" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => setError(null)}>Dismiss</button>
        </div>
      )}

      <SuggestionsList
        suggestions={suggestions}
        onSelect={handleSelectSuggestion}
        loading={loading}
      />
    </div>
  );
}

export default Home;
