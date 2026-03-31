import React, { useState } from 'react';
import LoginScreen from './components/LoginScreen';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import MealPlan from './components/MealPlan';
import FoodLog from './components/FoodLog';
import RecipeSuggester from './components/RecipeSuggester';

const TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { key: 'mealplan', label: 'Meal Plan', icon: '🍽️' },
  { key: 'foodlog', label: 'Food Log', icon: '📝' },
  { key: 'recipes', label: 'Recipes', icon: '👨‍🍳' },
];

const App = () => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [foodLog, setFoodLog] = useState([]);

  // Screen 1: Login / Sign Up
  if (!user) {
    return <LoginScreen onLogin={(userData) => setUser(userData)} />;
  }

  // Screen 2: Onboarding (collect health data)
  if (!profile) {
    return (
      <Onboarding
        userName={user.name}
        onComplete={(data) => setProfile({ ...data, name: data.name || user.name })}
      />
    );
  }

  // Main App with Navigation
  const renderTab = () => {
    switch (currentTab) {
      case 'dashboard':
        return <Dashboard profile={profile} foodLog={foodLog} />;
      case 'mealplan':
        return <MealPlan profile={profile} />;
      case 'foodlog':
        return <FoodLog onFoodLogged={(log) => setFoodLog(log)} />;
      case 'recipes':
        return <RecipeSuggester profile={profile} />;
      default:
        return <Dashboard profile={profile} foodLog={foodLog} />;
    }
  };

  return (
    <div className="app-container">
      {/* Desktop Sidebar */}
      <nav className="sidebar-nav">
        <div className="sidebar-brand">🥗 NourishIQ</div>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`nav-item ${currentTab === tab.key ? 'active' : ''}`}
            onClick={() => setCurrentTab(tab.key)}
          >
            <span className="nav-icon">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
        <div style={{ flex: 1 }}></div>
        <div className="sidebar-user">
          <span className="sidebar-avatar">{profile.name.charAt(0).toUpperCase()}</span>
          <div>
            <span className="sidebar-username">{profile.name}</span>
            <span className="sidebar-email">{user.email}</span>
          </div>
        </div>
        <p className="gemini-badge">Powered by Gemini AI ✨</p>
      </nav>

      {/* Main Content */}
      <main className="main-content" key={currentTab}>
        {renderTab()}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="bottom-nav">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`nav-item ${currentTab === tab.key ? 'active' : ''}`}
            onClick={() => setCurrentTab(tab.key)}
          >
            <span className="nav-icon">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
