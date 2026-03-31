import React, { useState } from 'react';
import './Onboarding.css';

const STEPS = [
  { key: 'name', label: 'What should we call you?' },
  { key: 'body', label: 'Your Body Metrics' },
  { key: 'diet', label: 'Dietary Preference' },
  { key: 'goal', label: 'Health Goal' },
  { key: 'allergies', label: 'Any Allergies?' },
  { key: 'activity', label: 'Activity Level' },
  { key: 'cuisine', label: 'Cuisine Preference' },
  { key: 'meals', label: 'Meals Per Day' },
];

const DIET_OPTIONS = ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Eggetarian'];
const GOAL_OPTIONS = ['Weight Loss', 'Muscle Gain', 'Maintain Weight', 'Manage Diabetes', 'Heart Health', 'Gut Health'];
const ALLERGY_OPTIONS = ['Gluten', 'Dairy', 'Nuts', 'Shellfish', 'Soy', 'None'];
const ACTIVITY_OPTIONS = ['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active'];
const CUISINE_OPTIONS = ['Indian', 'Mediterranean', 'Asian', 'Continental', 'Mixed'];
const MEAL_OPTIONS = ['2', '3', '4', '5+'];

const calcBMI = (weight, height) => {
  if (!weight || !height) return null;
  const h = height / 100;
  return (weight / (h * h)).toFixed(1);
};

const bmiCategory = (bmi) => {
  if (bmi < 18.5) return { label: 'Underweight', color: '#3B82F6' };
  if (bmi < 25) return { label: 'Normal', color: '#10B981' };
  if (bmi < 30) return { label: 'Overweight', color: '#F59E0B' };
  return { label: 'Obese', color: '#EF4444' };
};

const Onboarding = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    age: '',
    weight: '',
    height: '',
    diet: '',
    goal: '',
    allergies: [],
    activity: '',
    cuisine: '',
    mealFrequency: '',
  });

  const progress = ((step + 1) / STEPS.length) * 100;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleAllergy = (allergy) => {
    if (allergy === 'None') {
      setForm((prev) => ({ ...prev, allergies: ['None'] }));
      return;
    }
    setForm((prev) => {
      const filtered = prev.allergies.filter((a) => a !== 'None');
      const has = filtered.includes(allergy);
      return { ...prev, allergies: has ? filtered.filter((a) => a !== allergy) : [...filtered, allergy] };
    });
  };

  const canProceed = () => {
    switch (STEPS[step].key) {
      case 'name': return form.name.trim().length > 0;
      case 'body': return form.age && form.weight && form.height;
      case 'diet': return form.diet !== '';
      case 'goal': return form.goal !== '';
      case 'allergies': return form.allergies.length > 0;
      case 'activity': return form.activity !== '';
      case 'cuisine': return form.cuisine !== '';
      case 'meals': return form.mealFrequency !== '';
      default: return false;
    }
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      const bmi = calcBMI(parseFloat(form.weight), parseFloat(form.height));
      onComplete({ ...form, bmi });
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const bmi = calcBMI(parseFloat(form.weight), parseFloat(form.height));
  const bmiInfo = bmi ? bmiCategory(parseFloat(bmi)) : null;

  const renderStep = () => {
    const currentKey = STEPS[step].key;
    switch (currentKey) {
      case 'name':
        return (
          <div className="step-content">
            <div className="step-emoji">👋</div>
            <input
              type="text"
              className="input-field onboard-input"
              placeholder="Enter your name"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              autoFocus
            />
          </div>
        );
      case 'body':
        return (
          <div className="step-content">
            <div className="step-emoji">📏</div>
            <div className="body-inputs">
              <div className="input-group">
                <label>Age</label>
                <input type="number" className="input-field" placeholder="25" value={form.age} onChange={(e) => updateField('age', e.target.value)} />
              </div>
              <div className="input-group">
                <label>Weight (kg)</label>
                <input type="number" className="input-field" placeholder="70" value={form.weight} onChange={(e) => updateField('weight', e.target.value)} />
              </div>
              <div className="input-group">
                <label>Height (cm)</label>
                <input type="number" className="input-field" placeholder="175" value={form.height} onChange={(e) => updateField('height', e.target.value)} />
              </div>
            </div>
            {bmi && (
              <div className="bmi-result animate-scaleIn">
                <span className="bmi-value" style={{ color: bmiInfo.color }}>BMI: {bmi}</span>
                <span className="bmi-badge" style={{ background: bmiInfo.color }}>{bmiInfo.label}</span>
              </div>
            )}
          </div>
        );
      case 'diet':
        return (
          <div className="step-content">
            <div className="step-emoji">🥗</div>
            <div className="option-grid">
              {DIET_OPTIONS.map((opt) => (
                <button key={opt} className={`option-btn ${form.diet === opt ? 'selected' : ''}`} onClick={() => updateField('diet', opt)}>
                  {opt === 'Vegetarian' && '🌿 '}{opt === 'Non-Vegetarian' && '🍗 '}{opt === 'Vegan' && '🌱 '}{opt === 'Eggetarian' && '🥚 '}{opt}
                </button>
              ))}
            </div>
          </div>
        );
      case 'goal':
        return (
          <div className="step-content">
            <div className="step-emoji">🎯</div>
            <div className="option-grid">
              {GOAL_OPTIONS.map((opt) => (
                <button key={opt} className={`option-btn ${form.goal === opt ? 'selected' : ''}`} onClick={() => updateField('goal', opt)}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      case 'allergies':
        return (
          <div className="step-content">
            <div className="step-emoji">⚠️</div>
            <p className="step-hint">Select all that apply</p>
            <div className="option-grid">
              {ALLERGY_OPTIONS.map((opt) => (
                <button key={opt} className={`option-btn ${form.allergies.includes(opt) ? 'selected' : ''}`} onClick={() => toggleAllergy(opt)}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      case 'activity':
        return (
          <div className="step-content">
            <div className="step-emoji">🏃</div>
            <div className="option-grid single-col">
              {ACTIVITY_OPTIONS.map((opt) => (
                <button key={opt} className={`option-btn wide ${form.activity === opt ? 'selected' : ''}`} onClick={() => updateField('activity', opt)}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      case 'cuisine':
        return (
          <div className="step-content">
            <div className="step-emoji">🍽️</div>
            <div className="option-grid">
              {CUISINE_OPTIONS.map((opt) => (
                <button key={opt} className={`option-btn ${form.cuisine === opt ? 'selected' : ''}`} onClick={() => updateField('cuisine', opt)}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      case 'meals':
        return (
          <div className="step-content">
            <div className="step-emoji">🕐</div>
            <div className="option-grid">
              {MEAL_OPTIONS.map((opt) => (
                <button key={opt} className={`option-btn ${form.mealFrequency === opt ? 'selected' : ''}`} onClick={() => updateField('mealFrequency', opt)}>
                  {opt} meals/day
                </button>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="onboarding-screen">
      <div className="onboarding-container">
        {/* Progress Bar */}
        <div className="progress-bar-container">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <span className="progress-text">Step {step + 1} of {STEPS.length}</span>
        </div>

        {/* Step Card */}
        <div className="onboarding-card card" key={step}>
          <h2 className="step-title animate-fadeInUp">{STEPS[step].label}</h2>
          <div className="animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
            {renderStep()}
          </div>
        </div>

        {/* Navigation */}
        <div className="onboard-nav">
          {step > 0 && (
            <button className="btn-outline" onClick={handleBack}>
              ← Back
            </button>
          )}
          <button className="btn-primary" onClick={handleNext} disabled={!canProceed()}>
            {step === STEPS.length - 1 ? "Let's Go! 🚀" : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
