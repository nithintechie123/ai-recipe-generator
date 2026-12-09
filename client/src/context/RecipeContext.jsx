import { createContext, useState, useContext, useCallback, useRef } from "react";
import axios from "axios";
import { API_BASE } from "../config/api";

const RecipeContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useRecipe = () => {
  const context = useContext(RecipeContext);
  if (!context) {
    throw new Error("useRecipe must be used within a RecipeProvider");
  }
  return context;
};

export const RecipeProvider = ({ children }) => {
  const [ingredients,       setIngredients]       = useState([]);
  const [recipe,            setRecipe]            = useState(null);
  const [suggestions,       setSuggestions]       = useState([]);
  const [savedRecipes,      setSavedRecipes]      = useState([]);
  const [loading,           setLoading]           = useState(false);
  const [loadingAction,     setLoadingAction]     = useState("");
  const [error,             setError]             = useState(null);
  const [dietaryPreference, setDietaryPreference] = useState("");
  const [toast,             setToast]             = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    const id = Date.now();
    setToast({ id, message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3400);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const analyzeImage = useCallback(async (imageFile) => {
    setLoading(true);
    setLoadingAction("analyze");
    setError(null);
    try {
      const formData = new FormData();
      formData.append("image", imageFile);

      const { data } = await axios.post(`${API_BASE}/analyze`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const detected = Array.isArray(data.ingredients) ? data.ingredients : [];
      setIngredients(detected);
      if (detected.length > 0) {
        showToast(`Detected ${detected.length} ingredient${detected.length === 1 ? "" : "s"}`);
      }
      return detected;
    } catch (err) {
      const message = err.response?.data?.error || "Failed to analyze image";
      setError(message);
      throw new Error(message, { cause: err });
    } finally {
      setLoading(false);
      setLoadingAction("");
    }
  }, [showToast]);

  const generateRecipe = useCallback(
    async (ingredientList, diet) => {
      setLoading(true);
      setLoadingAction("generate");
      setError(null);
      try {
        const { data } = await axios.post(`${API_BASE}/generate`, {
          ingredients: ingredientList || ingredients,
          dietaryPreference: diet ?? dietaryPreference,
        });

        setRecipe(data.recipe);
        return data.recipe;
      } catch (err) {
        const message = err.response?.data?.error || "Failed to generate recipe";
        setError(message);
        throw new Error(message, { cause: err });
      } finally {
        setLoading(false);
        setLoadingAction("");
      }
    },
    [ingredients, dietaryPreference]
  );

  const getRecipeSuggestions = useCallback(
    async (ingredientList, diet) => {
      setLoading(true);
      setLoadingAction("suggestions");
      setError(null);
      try {
        const { data } = await axios.post(`${API_BASE}/suggestions`, {
          ingredients: ingredientList || ingredients,
          dietaryPreference: diet ?? dietaryPreference,
        });

        setSuggestions(data.suggestions);
        return data.suggestions;
      } catch (err) {
        const message = err.response?.data?.error || "Failed to get suggestions";
        setError(message);
        throw new Error(message, { cause: err });
      } finally {
        setLoading(false);
        setLoadingAction("");
      }
    },
    [ingredients, dietaryPreference]
  );

  const saveRecipe = useCallback(async (recipeData) => {
    try {
      const { data } = await axios.post(`${API_BASE}/save`, recipeData);
      setSavedRecipes((prev) => [data, ...prev]);
      showToast("Recipe saved to your collection!");
      return data;
    } catch (err) {
      const message = err.response?.data?.error || "Failed to save recipe";
      setError(message);
      showToast(message, "error");
      throw new Error(message, { cause: err });
    }
  }, [showToast]);

  const fetchSavedRecipes = useCallback(async (filters = {}) => {
    setLoading(true);
    setLoadingAction("fetch");
    try {
      const params = new URLSearchParams(filters).toString();
      const { data } = await axios.get(`${API_BASE}/saved?${params}`);
      setSavedRecipes(data);
      return data;
    } catch (err) {
      const message = err.response?.data?.error || "Failed to fetch recipes";
      setError(message);
      throw new Error(message, { cause: err });
    } finally {
      setLoading(false);
      setLoadingAction("");
    }
  }, []);

  const deleteSavedRecipe = useCallback(async (id) => {
    try {
      await axios.delete(`${API_BASE}/saved/${id}`);
      setSavedRecipes((prev) => prev.filter((r) => r._id !== id));
      showToast("Recipe removed from saved list");
    } catch (err) {
      const message = err.response?.data?.error || "Failed to delete recipe";
      setError(message);
      showToast(message, "error");
      throw new Error(message, { cause: err });
    }
  }, [showToast]);

  const clearRecipe = useCallback(() => {
    setRecipe(null);
    setSuggestions([]);
    setError(null);
  }, []);

  const value = {
    ingredients, setIngredients,
    recipe, setRecipe,
    suggestions, setSuggestions,
    savedRecipes,
    loading,
    loadingAction,
    error, setError,
    dietaryPreference, setDietaryPreference,
    toast, showToast, dismissToast,
    analyzeImage,
    generateRecipe,
    getRecipeSuggestions,
    saveRecipe,
    fetchSavedRecipes,
    deleteSavedRecipe,
    clearRecipe,
  };

  return (
    <RecipeContext.Provider value={value}>{children}</RecipeContext.Provider>
  );
};
