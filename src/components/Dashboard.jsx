import React, { useState, useEffect } from 'react';
import { getDashboardInsight } from '../api';
import './Dashboard.css';

const bmiCategory = (bmi) => {
  const val = parseFloat(bmi);
  if (val < 18.5) return { label: 'Underweight', color: '#3B82F6', bg: '#EFF6FF' };
  if (val < 25) return { label: 'Normal', color: '#10B981', bg: '#F0FDF4' };
  if (val < 30) return { label: 'Overweight', color: '#F59E0B', bg: '#FFFBEB' };
  return { label: 'Obese', color: '#EF4444', bg: '#FEF2F2' };
};

const calcDailyCalories = (profile) => {
  const w = parseFloat(profile.weight) || 70;
  const h = parseFloat(profile.height) || 170;
  const a = parseFloat(profile.age) || 25;
  let bmr = 10 * w + 6.25 * h - 5 * a + 5;
  const multipliers = { 'Sedentary': 1.2, 'Lightly Active': 1.375, 'Moderately Active': 1.55, 'Very Active': 1.725 };
  const tdee = bmr * (multipliers[profile.activity] || 1.375);
  if (profile.goal === 'Weight Loss') return Math.round(tdee - 400);
  if (profile.goal === 'Muscle Gain') return Math.round(tdee + 300);
  return Math.round(tdee);
};

const MacroRing = ({ value, max, color, label, size = 64 }) => {
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(value / (max || 1), 1);
  const offset = circumference * (1 - pct);
  return (
    <div className="macro-ring-item">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="#E5E7EB" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          transform={`rotate(-90 ${size/2} ${size/2})`} style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
      </svg>
      <div className="macro-ring-label">
        <span className="macro-ring-value">{value}g</span>
        <span className="macro-ring-name">{label}</span>
      </div>
    </div>
  );
};

const Dashboard = ({ profile, foodLog = [] }) => {
  const [waterCount, setWaterCount] = useState(0);
  const [insight, setInsight] = useState(null);
  const [insightLoading, setInsightLoading] = useState(true);

  const calorieGoal = calcDailyCalories(profile);
  const bmiInfo = bmiCategory(profile.bmi);

  const totalCalories = foodLog.reduce((sum, item) => sum + (item.calories || 0), 0);
  const totalProtein = foodLog.reduce((sum, item) => sum + (item.protein || 0), 0);
  const totalCarbs = foodLog.reduce((sum, item) => sum + (item.carbs || 0), 0);
  const totalFat = foodLog.reduce((sum, item) => sum + (item.fat || 0), 0);

  const caloriePct = Math.min((totalCalories / calorieGoal) * 100, 100);

  useEffect(() => {
    let cancelled = false;
    const fetchInsight = async () => {
      setInsightLoading(true);
      try {
        const data = await getDashboardInsight(profile);
        if (!cancelled) setInsight(data);
      } catch (err) {
        if (!cancelled) setInsight({ tip: 'Stay hydrated and eat balanced meals!', quote: '"Let food be thy medicine." — Hippocrates' });
      } finally {
        if (!cancelled) setInsightLoading(false);
      }
    };
    fetchInsight();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="dashboard screen-enter">
      {/* Greeting */}
      <div className="greeting-section">
        <h1 className="greeting-text">Hello, {profile.name}! 🌿</h1>
        <p className="greeting-date">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* BMI Card */}
      <div className="card bmi-card" style={{ borderLeft: `4px solid ${bmiInfo.color}` }}>
        <div className="bmi-card-header">
          <span className="bmi-card-label">Your BMI</span>
          <span className="bmi-card-badge" style={{ background: bmiInfo.color }}>{bmiInfo.label}</span>
        </div>
        <div className="bmi-card-value" style={{ color: bmiInfo.color }}>{profile.bmi}</div>
        <div className="bmi-card-details">
          <span>{profile.weight} kg</span>
          <span>•</span>
          <span>{profile.height} cm</span>
          <span>•</span>
          <span>{profile.age} yrs</span>
        </div>
      </div>

      {/* Calorie Goal */}
      <div className="card calorie-card">
        <h3>Daily Calories</h3>
        <div className="calorie-bar-container">
          <div className="calorie-bar">
            <div className="calorie-fill" style={{ width: `${caloriePct}%`, background: caloriePct > 90 ? '#EF4444' : 'var(--primary)' }}></div>
          </div>
          <div className="calorie-labels">
            <span>{totalCalories} consumed</span>
            <span>{calorieGoal} goal</span>
          </div>
        </div>
      </div>

      {/* Macro Rings */}
      <div className="card macros-card">
        <h3>Today's Macros</h3>
        <div className="macros-grid">
          <MacroRing value={totalProtein} max={Math.round(calorieGoal * 0.3 / 4)} color="#10B981" label="Protein" />
          <MacroRing value={totalCarbs} max={Math.round(calorieGoal * 0.45 / 4)} color="#F59E0B" label="Carbs" />
          <MacroRing value={totalFat} max={Math.round(calorieGoal * 0.25 / 9)} color="#3B82F6" label="Fat" />
        </div>
      </div>

      {/* Water Tracker */}
      <div className="card water-card">
        <div className="water-header">
          <h3>💧 Water Intake</h3>
          <span className="water-count">{waterCount} / 8 glasses</span>
        </div>
        <div className="water-glasses">
          {Array.from({ length: 8 }).map((_, i) => (
            <button key={i} className={`water-glass ${i < waterCount ? 'filled' : ''}`} onClick={() => setWaterCount(i + 1)}>
              💧
            </button>
          ))}
        </div>
        {waterCount > 0 && (
          <button className="water-reset" onClick={() => setWaterCount(0)}>Reset</button>
        )}
      </div>

      {/* AI Insight */}
      <div className="card insight-card">
        <h3>🤖 AI Health Insight</h3>
        {insightLoading ? (
          <div className="insight-skeleton">
            <div className="skeleton skeleton-text long"></div>
            <div className="skeleton skeleton-text"></div>
            <div className="skeleton skeleton-text short" style={{ marginTop: '1rem' }}></div>
          </div>
        ) : insight ? (
          <div className="insight-content animate-fadeIn">
            <div className="insight-tip">
              <span className="insight-icon">💡</span>
              <p>{insight.tip}</p>
            </div>
            <div className="insight-quote">
              <span className="insight-icon">✨</span>
              <p><em>{insight.quote}</em></p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Dashboard;
