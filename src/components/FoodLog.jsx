import React, { useState } from 'react';
import { analyzeFood } from '../api';
import './FoodLog.css';

const MacroRingSVG = ({ value, max, color, label, size = 80 }) => {
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? Math.min(value / max, 1) : 0;
  const offset = circumference * (1 - pct);
  return (
    <div className="foodlog-ring-item">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="#E5E7EB" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          transform={`rotate(-90 ${size/2} ${size/2})`} style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
        <text x={size/2} y={size/2 - 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={color}>{value}g</text>
        <text x={size/2} y={size/2 + 12} textAnchor="middle" fontSize="9" fill="#9CA3AF">{label}</text>
      </svg>
    </div>
  );
};

const FoodLog = ({ onFoodLogged }) => {
  const [input, setInput] = useState('');
  const [log, setLog] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totalCalories = log.reduce((s, i) => s + (i.calories || 0), 0);
  const totalProtein = log.reduce((s, i) => s + (i.protein || 0), 0);
  const totalCarbs = log.reduce((s, i) => s + (i.carbs || 0), 0);
  const totalFat = log.reduce((s, i) => s + (i.fat || 0), 0);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await analyzeFood(input.trim());
      const entry = { ...result, food: input.trim(), timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
      const newLog = [entry, ...log];
      setLog(newLog);
      if (onFoodLogged) onFoodLogged(newLog);
      setInput('');
    } catch (err) {
      setError('Failed to analyze food. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const removeEntry = (index) => {
    const newLog = log.filter((_, i) => i !== index);
    setLog(newLog);
    if (onFoodLogged) onFoodLogged(newLog);
  };

  return (
    <div className="foodlog screen-enter">
      <h1>📝 Food Log</h1>
      <p className="foodlog-subtitle">Track what you eat, powered by AI analysis</p>

      {/* Input */}
      <form className="foodlog-form card" onSubmit={handleAnalyze}>
        <div className="foodlog-input-row">
          <input
            type="text"
            className="input-field"
            placeholder="e.g. 2 rotis with dal and sabzi"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button type="submit" className="btn-primary analyze-btn" disabled={loading || !input.trim()}>
            {loading ? <span className="spinner"></span> : '🔍 Analyze'}
          </button>
        </div>
      </form>

      {error && (
        <div className="error-card animate-scaleIn">
          <span className="error-title">⚠️</span> {error}
        </div>
      )}

      {/* Macro Rings */}
      {log.length > 0 && (
        <div className="card macros-overview">
          <h3>Today's Totals</h3>
          <div className="foodlog-total-cal">{totalCalories} kcal consumed</div>
          <div className="foodlog-rings">
            <MacroRingSVG value={totalProtein} max={120} color="#10B981" label="Protein" />
            <MacroRingSVG value={totalCarbs} max={250} color="#F59E0B" label="Carbs" />
            <MacroRingSVG value={totalFat} max={70} color="#3B82F6" label="Fat" />
          </div>
        </div>
      )}

      {/* Loading Card */}
      {loading && (
        <div className="card analyze-skeleton">
          <div className="skeleton" style={{ width: '50%', height: '1.2rem', marginBottom: '0.75rem' }}></div>
          <div className="skeleton" style={{ width: '100%', height: '0.9rem', marginBottom: '0.5rem' }}></div>
          <div className="skeleton" style={{ width: '80%', height: '0.9rem', marginBottom: '0.75rem' }}></div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <div className="skeleton" style={{ flex: 1, height: '2.5rem' }}></div>
            <div className="skeleton" style={{ flex: 1, height: '2.5rem' }}></div>
            <div className="skeleton" style={{ flex: 1, height: '2.5rem' }}></div>
            <div className="skeleton" style={{ flex: 1, height: '2.5rem' }}></div>
          </div>
        </div>
      )}

      {/* Food Entries */}
      <div className="food-entries">
        {log.map((entry, i) => (
          <div key={i} className="card food-entry animate-fadeInUp">
            <div className="food-entry-header">
              <div>
                <span className="food-entry-emoji">{entry.emoji || '🍽️'}</span>
                <span className="food-entry-name">{entry.food}</span>
              </div>
              <div className="food-entry-actions">
                <span className="food-entry-time">{entry.timestamp}</span>
                <button className="food-entry-remove" onClick={() => removeEntry(i)}>✕</button>
              </div>
            </div>
            <div className="food-entry-macros">
              <div className="macro-item cal">
                <span className="macro-val">{entry.calories}</span>
                <span className="macro-label">kcal</span>
              </div>
              <div className="macro-item">
                <span className="macro-val">{entry.protein}g</span>
                <span className="macro-label">Protein</span>
              </div>
              <div className="macro-item">
                <span className="macro-val">{entry.carbs}g</span>
                <span className="macro-label">Carbs</span>
              </div>
              <div className="macro-item">
                <span className="macro-val">{entry.fat}g</span>
                <span className="macro-label">Fat</span>
              </div>
            </div>
            <div className="food-entry-score">
              <div className="health-score-bar">
                <div className="health-score-fill" style={{
                  width: `${(entry.healthScore || 5) * 10}%`,
                  background: (entry.healthScore || 5) >= 7 ? '#10B981' : (entry.healthScore || 5) >= 4 ? '#F59E0B' : '#EF4444'
                }}></div>
              </div>
              <span className="health-score-label">Health: {entry.healthScore}/10</span>
            </div>
            {entry.healthInsight && (
              <p className="food-entry-insight">💡 {entry.healthInsight}</p>
            )}
          </div>
        ))}
      </div>

      {log.length === 0 && !loading && (
        <div className="foodlog-empty">
          <span className="empty-icon">🥄</span>
          <p>No food logged yet. Start by entering what you ate!</p>
        </div>
      )}
    </div>
  );
};

export default FoodLog;
