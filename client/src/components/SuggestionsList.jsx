function SuggestionsList({ suggestions, onSelect, loading }) {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="suggestions-list-container">
      <div className="section-header-row">
        <div>
          <span className="eyebrow-tag">AI Ideas</span>
          <h3>Recipe Suggestions</h3>
          <p className="suggestions-subtitle">Pick a dish to generate full step-by-step instructions and nutrition:</p>
        </div>
      </div>

      <div className="suggestions-grid">
        {suggestions.map((suggestion, index) => (
          <button
            key={`${suggestion.title}-${index}`}
            type="button"
            disabled={loading}
            className="suggestion-card"
            onClick={() => onSelect(suggestion.title)}
          >
            <div className="suggestion-card-top">
              <h4>{suggestion.title}</h4>
              <p>{suggestion.description}</p>
            </div>

            <div className="suggestion-card-bottom">
              <div className="suggestion-meta">
                {suggestion.difficulty && (
                  <span className={`difficulty-badge ${suggestion.difficulty.toLowerCase()}`}>
                    {suggestion.difficulty}
                  </span>
                )}
                {suggestion.cookTime && <span>{suggestion.cookTime}</span>}
              </div>

              {suggestion.dietaryTags && suggestion.dietaryTags.length > 0 && (
                <div className="recipe-tags">
                  {suggestion.dietaryTags.map((tag, i) => (
                    <span key={i} className="diet-tag">{tag}</span>
                  ))}
                </div>
              )}

              <span className="card-cta-link">
                Generate full recipe <span aria-hidden="true">&rarr;</span>
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default SuggestionsList;
