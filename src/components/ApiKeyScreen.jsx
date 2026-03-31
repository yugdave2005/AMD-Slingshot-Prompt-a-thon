import React, { useState } from 'react';
import { validateApiKey } from '../api';
import './ApiKeyScreen.css';

const ApiKeyScreen = ({ onKeyValidated }) => {
  const [key, setKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!key.trim()) {
      setError('Please enter your API key');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await validateApiKey(key.trim());
      onKeyValidated(key.trim());
    } catch (err) {
      setError('Invalid API key. Please check and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="apikey-screen">
      <div className="apikey-container animate-fadeInUp">
        <div className="apikey-logo">
          <span className="logo-icon">🥗</span>
          <h1 className="logo-text">NourishIQ</h1>
          <p className="logo-tagline">AI-Powered Food & Health</p>
        </div>

        <div className="apikey-card card">
          <h2>Welcome!</h2>
          <p className="apikey-desc">
            Enter your Gemini API key to get started with personalized nutrition.
          </p>

          <form onSubmit={handleSubmit} className="apikey-form">
            <div className="input-group">
              <label htmlFor="apikey-input">Gemini API Key</label>
              <input
                id="apikey-input"
                type="password"
                className="input-field"
                placeholder="AIzaSy..."
                value={key}
                onChange={(e) => setKey(e.target.value)}
                disabled={loading}
              />
              <span className="input-hint">
                🔑 Get your free key at{' '}
                <a href="https://aistudio.google.com" target="_blank" rel="noopener noreferrer">
                  aistudio.google.com
                </a>
              </span>
            </div>

            {error && (
              <div className="error-card animate-scaleIn">
                <span className="error-title">⚠️ Error</span>
                <p>{error}</p>
              </div>
            )}

            <button type="submit" className="btn-primary apikey-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span> Validating...
                </>
              ) : (
                <>Continue →</>
              )}
            </button>
          </form>
        </div>

        <p className="gemini-badge">Powered by Gemini AI ✨</p>
      </div>
    </div>
  );
};

export default ApiKeyScreen;
