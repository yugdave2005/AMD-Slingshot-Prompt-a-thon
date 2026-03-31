import React, { useState } from 'react';
import { generateRecipe } from '../api';
import './RecipeSuggester.css';

const SkeletonRecipe = () => (
  <div className="card recipe-skeleton">
    <div className="skeleton" style={{ width: '60%', height: '1.5rem', marginBottom: '1rem' }}></div>
    <div className="skeleton" style={{ width: '40%', height: '1rem', marginBottom: '1.5rem' }}></div>
    <div className="skeleton" style={{ width: '30%', height: '1rem', marginBottom: '0.5rem' }}></div>
    <div className="skeleton" style={{ width: '90%', height: '0.9rem', marginBottom: '0.35rem' }}></div>
    <div className="skeleton" style={{ width: '85%', height: '0.9rem', marginBottom: '0.35rem' }}></div>
    <div className="skeleton" style={{ width: '80%', height: '0.9rem', marginBottom: '0.35rem' }}></div>
    <div className="skeleton" style={{ width: '70%', height: '0.9rem', marginBottom: '1.5rem' }}></div>
    <div className="skeleton" style={{ width: '30%', height: '1rem', marginBottom: '0.5rem' }}></div>
    <div className="skeleton" style={{ width: '100%', height: '0.9rem', marginBottom: '0.35rem' }}></div>
    <div className="skeleton" style={{ width: '95%', height: '0.9rem', marginBottom: '0.35rem' }}></div>
    <div className="skeleton" style={{ width: '100%', height: '0.9rem', marginBottom: '0.35rem' }}></div>
  </div>
);

const RecipeSuggester = ({ profile }) => {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchRecipe = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await generateRecipe(profile);
      setRecipe(data);
    } catch (err) {
      setError('Failed to generate recipe. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="recipe-page screen-enter">
      <div className="recipe-header">
        <div>
          <h1>👨‍🍳 Recipe Ideas</h1>
          <p className="recipe-subtitle">Healthy recipes tailored to you</p>
        </div>
      </div>

      <button className="btn-accent surprise-btn" onClick={fetchRecipe} disabled={loading}>
        {loading ? (
          <><span className="spinner"></span> Cooking up...</>
        ) : (
          <>Surprise Me 🎲</>
        )}
      </button>

      {error && (
        <div className="error-card animate-scaleIn">
          <span className="error-title">⚠️</span> {error}
        </div>
      )}

      {loading && <SkeletonRecipe />}

      {recipe && !loading && (
        <div className="card recipe-card animate-fadeInUp">
          {/* Header */}
          <div className="recipe-title-section">
            <span className="recipe-emoji">{recipe.emoji || '🍽️'}</span>
            <div>
              <h2 className="recipe-name">{recipe.recipeName}</h2>
              <div className="recipe-meta">
                <span>⏱ {recipe.prepTime}</span>
                <span>•</span>
                <span>🍽 {recipe.servings} servings</span>
              </div>
            </div>
          </div>

          {/* Nutrition */}
          <div className="recipe-nutrition">
            <div className="rn-item">
              <span className="rn-val">{recipe.totalCalories}</span>
              <span className="rn-label">kcal</span>
            </div>
            <div className="rn-item">
              <span className="rn-val">{recipe.protein}g</span>
              <span className="rn-label">Protein</span>
            </div>
            <div className="rn-item">
              <span className="rn-val">{recipe.carbs}g</span>
              <span className="rn-label">Carbs</span>
            </div>
            <div className="rn-item">
              <span className="rn-val">{recipe.fat}g</span>
              <span className="rn-label">Fat</span>
            </div>
          </div>

          {/* Ingredients */}
          <div className="recipe-section">
            <h3>🧾 Ingredients</h3>
            <ul className="ingredients-list">
              {(recipe.ingredients || []).map((ing, i) => (
                <li key={i}>{ing}</li>
              ))}
            </ul>
          </div>

          {/* Steps */}
          <div className="recipe-section">
            <h3>📋 Instructions</h3>
            <ol className="steps-list">
              {(recipe.steps || []).map((step, i) => (
                <li key={i}>
                  <span className="step-number">{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Health Benefit */}
          {recipe.healthBenefit && (
            <div className="recipe-benefit">
              <span>🌿</span>
              <span>{recipe.healthBenefit}</span>
            </div>
          )}
        </div>
      )}

      {!recipe && !loading && (
        <div className="recipe-empty">
          <span className="empty-icon">🎲</span>
          <p>Tap "Surprise Me" to discover a healthy recipe personalized for you!</p>
        </div>
      )}
    </div>
  );
};

export default RecipeSuggester;
