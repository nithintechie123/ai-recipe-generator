# ChefMate — AI Recipe Generator

<p align="center">
  <img src="client/public/chefmate-logo.webp" alt="ChefMate Logo" width="180" />
</p>

ChefMate is a full-stack AI recipe studio that turns food photos and pantry ingredient lists into step-by-step recipes. Upload, drag-and-drop, or paste an image—or build your basket manually—detect ingredients with AI vision, customize dietary preferences, cook with interactive tools, and save favorites to your personal cookbook.

## Features

- **AI Vision Ingredient Detection**: Upload, drag-and-drop, or paste (`Ctrl+V`) food/fridge photos (auto-normalizes JPG, PNG, WebP, AVIF, JFIF, GIF, and BMP in the browser) with an animated AI scan overlay.
- **Interactive Pantry Builder**: Add comma-separated ingredients, toggle quick-add pantry staples, or edit/clear detected items.
- **Dietary Customization**: Filter recipe generation for Vegan, Vegetarian, Keto, Gluten-Free, Dairy-Free, Low Carb, High Protein, or Paleo.
- **Full Recipe Generation & Ideas**: Generate a complete recipe with nutrition & serving suggestions, or brainstorm 3 recipe ideas first.
- **Interactive Cooking Mode**:
  - Servings scaler (`-` / `+`) that scales numeric/fractional ingredient quantities
  - Checkable ingredients list with one-click shopping list copy
  - Step-by-step completion tracker with live progress bar
  - Built-in kitchen countdown timer (`5m`, `10m`, `15m`, `+1m`) and print-friendly layout
- **Saved Cookbook**: Save, search, filter by diet or difficulty, view details, and delete recipes with in-app toast notifications.

## Tech Stack

- **Frontend**: React 19, Vite, React Router, Axios
- **Backend**: Node.js, Express 5, MongoDB, Mongoose, Multer
- **AI**: Groq SDK (`qwen/qwen3.8-27b` for vision analysis, `openai/gpt-oss-120b` for recipe generation)

## System Architecture

```text
User
  |
  v
React + Vite Client (ChefMate UI)
  |
  |  HTTP requests through /api proxy
  v
Express Server
  |
  +-- Multer handles image uploads (in-memory buffer)
  |
  +-- Groq SDK runs vision analysis & recipe generation
  |
  +-- Mongoose reads and writes saved recipes
  v
MongoDB
```

### Application Flow

1. The user uploads/pastes a food image or builds an ingredient list manually in the React client.
2. Non-standard or oversized images are normalized to JPEG in the browser before hitting `/api/recipes/analyze`.
3. Image uploads are validated by Multer before reaching the recipe controller.
4. The recipe controller calls the Groq API (`qwen/qwen3.8-27b` for vision, `openai/gpt-oss-120b` for text) to extract ingredients or generate recipes.
5. Generated recipes open in the interactive cooking view with scaling, checklists, step progress, and a kitchen timer.
6. Saved recipes are persisted in MongoDB through Mongoose and can be searched, filtered, opened by ID, or deleted.

### Main Responsibilities

- `client/src/pages` contains route-level screens: Home, Recipe Result, Saved Recipes, and Recipe Detail.
- `client/src/components` contains reusable UI components: `Navbar`, `ImageUploader`, `IngredientList`, `DietaryFilter`, `SuggestionsList`, `RecipeCard`, `RecipeDisplay`, `KitchenTimer`, and `Loader`.
- `client/src/constants` and `client/src/utils` hold shared dietary/difficulty options, image normalization, and recipe scaling helpers.
- `client/src/context/RecipeContext.jsx` centralizes recipe state, API calls, and toast notifications.
- `server/routes/recipeRoutes.js` defines API endpoints.
- `server/controllers/recipeController.js` handles image analysis, recipe generation, saving, fetching, and deleting recipes.
- `server/utils/recipeAI.js` builds Groq prompts and parses structured AI responses.
- `server/middleware/upload.js` configures Multer memory storage and image file filtering.
- `server/models/Recipe.js` defines the saved recipe schema.
- `server/config/db.js` connects the backend to MongoDB.
- `server/config/groq.js` configures the Groq SDK client.

## Project Structure

```text
ai-recipe-generator/
  client/   React + Vite frontend (ChefMate)
  server/   Express API and MongoDB models
```

## Getting Started

### 1. Install dependencies

```bash
cd client
npm install

cd ../server
npm install
```

### 2. Configure environment variables

Create `server/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
# Optional model overrides:
# GROQ_VISION_MODEL=qwen/qwen3.8-27b
# GROQ_TEXT_MODEL=openai/gpt-oss-120b
```

### 3. Run the backend

```bash
cd server
npm run dev
```

The API runs at `http://localhost:5000`.

### 4. Run the frontend

Open a second terminal:

```bash
cd client
npm run dev
```

The app runs at `http://localhost:5173`.

## Available Scripts

### Client

```bash
npm run dev      # Start Vite dev server
npm run build    # Build production frontend
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

### Server

```bash
npm run dev      # Start server with nodemon
npm start        # Start server with node
```

## API Routes

Base path: `/api/recipes`

- `POST /analyze` - Analyze uploaded image
- `POST /generate` - Generate one recipe
- `POST /suggestions` - Generate recipe suggestions
- `POST /save` - Save a recipe
- `GET /saved` - Get saved recipes
- `GET /saved/:id` - Get one saved recipe
- `DELETE /saved/:id` - Delete a saved recipe

Health check:

- `GET /api/health`

## Notes

- The frontend dev server proxies `/api` requests to `http://localhost:5000`.
- Keep `.env` files out of git. Add `.env.example` if you want to share required variable names safely.
