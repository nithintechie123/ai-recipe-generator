import { Link, useLocation } from "react-router-dom";
import { useRecipe } from "../context/RecipeContext";
import chefMateLogo from "../assets/ChefMate.webp";

function Navbar() {
  const location = useLocation();
  const { savedRecipes } = useRecipe();
  const isSavedPage = location.pathname.startsWith("/saved");

  return (
    <nav className="navbar print-hide">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">
            <img src={chefMateLogo} alt="ChefMate logo" className="logo-img" />
          </span>
          <span className="logo-wordmark">
            <span className="logo-text">
              Chef<span className="logo-accent">Mate</span>
            </span>
            <span className="logo-subtext">AI Recipe Generator</span>
          </span>
        </Link>
        <div className="navbar-links">
          <Link to="/" className={`nav-link${location.pathname === "/" ? " active" : ""}`}>
            Home
          </Link>
          <Link to="/saved" className={`nav-link${isSavedPage ? " active" : ""}`}>
            <span>Saved Recipes</span>
            {savedRecipes.length > 0 && (
              <span className="nav-badge">{savedRecipes.length}</span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
