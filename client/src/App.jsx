import { Routes, Route, Link } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import RecipeResult from "./pages/RecipeResult";
import SavedRecipes from "./pages/SavedRecipes";
import RecipeDetail from "./pages/RecipeDetail";
import { useRecipe } from "./context/RecipeContext";
import chefMateLogo from "./assets/ChefMate.webp";

function App() {
  const { toast, dismissToast } = useRecipe();

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/"          element={<Home />} />
          <Route path="/recipe"    element={<RecipeResult />} />
          <Route path="/saved"     element={<SavedRecipes />} />
          <Route path="/saved/:id" element={<RecipeDetail />} />
        </Routes>
      </main>

      <footer className="app-footer print-hide">
        <div className="footer-container">
          <div className="footer-brand">
            <img src={chefMateLogo} alt="ChefMate logo" className="footer-logo-img" />
            <div>
              <strong>ChefMate</strong>
              <p>AI Recipe Generator — Turn food photos &amp; pantry items into recipes.</p>
            </div>
          </div>
          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/saved">Saved Recipes</Link>
          </div>
        </div>
      </footer>

      {toast && (
        <div className={`toast-banner ${toast.type}`} role="status" aria-live="polite">
          <span>{toast.message}</span>
          <button type="button" onClick={dismissToast} aria-label="Dismiss notification">
            &times;
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
