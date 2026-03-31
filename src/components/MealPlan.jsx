import React, { useState } from 'react';
import { generateMealPlan } from '../api';
import './MealPlan.css';

const MEAL_LABELS = {
  breakfast: { label: 'Breakfast', time: '8:00 AM' },
  morningSnack: { label: 'Morning Snack', time: '10:30 AM' },
  lunch: { label: 'Lunch', time: '1:00 PM' },
  eveningSnack: { label: 'Evening Snack', time: '4:30 PM' },
  dinner: { label: 'Dinner', time: '7:30 PM' },
};

const MealCard = ({ meal, mealKey, isVeg }) => {
  const info = MEAL_LABELS[mealKey];
  return (
    <div className="card meal-card animate-fadeInUp">
      <div className="meal-card-header">
        <div className="meal-time-group">
          <span className="meal-emoji">{meal.emoji || '🍽️'}</span>
          <div>
            <h4 className="meal-label">{info.label}</h4>
            <span className="meal-time">{info.time}</span>
          </div>
        </div>
        {isVeg && <span className="veg-badge">🌿 Veg</span>}
      </div>
      <h3 className="meal-name">{meal.name}</h3>
      <p className="meal-desc">{meal.description}</p>
      <div className="meal-macros">
        <div className="macro-item cal">
          <span className="macro-val">{meal.calories}</span>
          <span className="macro-label">kcal</span>
        </div>
        <div className="macro-item">
          <span className="macro-val">{meal.protein}g</span>
          <span className="macro-label">Protein</span>
        </div>
        <div className="macro-item">
          <span className="macro-val">{meal.carbs}g</span>
          <span className="macro-label">Carbs</span>
        </div>
        <div className="macro-item">
          <span className="macro-val">{meal.fat}g</span>
          <span className="macro-label">Fat</span>
        </div>
      </div>
      {meal.prepTip && (
        <div className="meal-tip">
          <span>💡</span>
          <span>{meal.prepTip}</span>
        </div>
      )}
    </div>
  );
};

const SkeletonCard = () => (
  <div className="card meal-card skeleton-meal">
    <div className="skeleton" style={{ width: '40%', height: '1rem', marginBottom: '0.75rem' }}></div>
    <div className="skeleton" style={{ width: '70%', height: '1.3rem', marginBottom: '0.5rem' }}></div>
    <div className="skeleton" style={{ width: '100%', height: '0.9rem', marginBottom: '0.5rem' }}></div>
    <div className="skeleton" style={{ width: '90%', height: '0.9rem', marginBottom: '1rem' }}></div>
    <div style={{ display: 'flex', gap: '0.5rem' }}>
      <div className="skeleton" style={{ width: '25%', height: '2.5rem' }}></div>
      <div className="skeleton" style={{ width: '25%', height: '2.5rem' }}></div>
      <div className="skeleton" style={{ width: '25%', height: '2.5rem' }}></div>
      <div className="skeleton" style={{ width: '25%', height: '2.5rem' }}></div>
    </div>
  </div>
);

const MealPlan = ({ profile }) => {
  const [mealPlan, setMealPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isVeg = ['Vegetarian', 'Vegan', 'Eggetarian'].includes(profile.diet);

  const fetchMealPlan = async (force = false) => {
    if (mealPlan && !force) return;
    setLoading(true);
    setError('');
    try {
      const data = await generateMealPlan(profile);
      setMealPlan(data);
    } catch (err) {
      console.error('MealPlan generation error:', err);
      setError(`Error: ${err.message || 'Failed to generate meal plan. Please try again.'}`);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (!mealPlan) fetchMealPlan();
  }, []);

  const totalCalories = mealPlan
    ? Object.values(mealPlan).reduce((s, m) => s + (m.calories || 0), 0)
    : 0;

  return (
    <div className="mealplan screen-enter">
      <div className="mealplan-header">
        <div>
          <h1>🍽️ Meal Plan</h1>
          <p className="mealplan-subtitle">Personalized for your {profile.diet} diet</p>
        </div>
        <button
          className="btn-outline regen-btn"
          onClick={() => fetchMealPlan(true)}
          disabled={loading}
        >
          🔄 Regenerate
        </button>
      </div>

      {mealPlan && !loading && (
        <div className="total-cal-banner card">
          <span>📊 Total Day</span>
          <span className="total-cal-value">{totalCalories} kcal</span>
        </div>
      )}

      {error && (
        <div className="error-card animate-scaleIn">
          <span className="error-title">⚠️ Error</span>
          <p>{error}</p>
          <button className="btn-primary" style={{ marginTop: '0.75rem' }} onClick={() => fetchMealPlan(true)}>
            Retry
          </button>
        </div>
      )}

      <div className="meals-list">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : mealPlan ? (
          Object.keys(MEAL_LABELS).map((key, i) =>
            mealPlan[key] ? (
              <div key={key} style={{ animationDelay: `${i * 0.08}s` }}>
                <MealCard meal={mealPlan[key]} mealKey={key} isVeg={isVeg} />
              </div>
            ) : null
          )
        ) : null}
      </div>
    </div>
  );
};

export default MealPlan;
