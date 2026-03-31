import React, { useState } from 'react';
import './LoginScreen.css';

const LoginScreen = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (isSignUp && !form.name.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }
    if (!form.password || form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    // Simulate auth
    setTimeout(() => {
      const userName = isSignUp ? form.name.trim() : form.email.split('@')[0];
      onLogin({ name: userName, email: form.email.trim() });
      setLoading(false);
    }, 800);
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    // Simulate Google OAuth
    setTimeout(() => {
      onLogin({ name: 'User', email: 'user@gmail.com' });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="login-screen">
      <div className="login-container animate-fadeInUp">
        {/* Branding */}
        <div className="login-logo">
          <span className="logo-icon">🥗</span>
          <h1 className="logo-text">NourishIQ</h1>
          <p className="logo-tagline">AI-Powered Food & Health</p>
        </div>

        {/* Login Card */}
        <div className="login-card card">
          <h2>{isSignUp ? 'Create Account' : 'Welcome Back'}</h2>
          <p className="login-desc">
            {isSignUp
              ? 'Sign up to start your personalized health journey'
              : 'Sign in to continue your health journey'}
          </p>

          {/* Google Sign-In */}
          <button className="google-btn" onClick={handleGoogleLogin} disabled={loading}>
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <div className="divider">
            <span>or</span>
          </div>

          {/* Email Form */}
          <form onSubmit={handleSubmit} className="login-form">
            {isSignUp && (
              <div className="input-group">
                <label htmlFor="login-name">Full Name</label>
                <input
                  id="login-name"
                  type="text"
                  className="input-field"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  disabled={loading}
                />
              </div>
            )}

            <div className="input-group">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="input-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                disabled={loading}
              />
            </div>

            {error && (
              <div className="error-card animate-scaleIn">
                <span className="error-title">⚠️</span> {error}
              </div>
            )}

            <button type="submit" className="btn-primary login-btn" disabled={loading}>
              {loading ? (
                <><span className="spinner"></span> Please wait...</>
              ) : isSignUp ? (
                'Create Account'
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="login-switch">
            {isSignUp ? (
              <>Already have an account? <button className="link-btn" onClick={() => { setIsSignUp(false); setError(''); }}>Sign In</button></>
            ) : (
              <>Don't have an account? <button className="link-btn" onClick={() => { setIsSignUp(true); setError(''); }}>Sign Up</button></>
            )}
          </p>
        </div>

        <p className="gemini-badge">Powered by Gemini AI ✨</p>
      </div>
    </div>
  );
};

export default LoginScreen;
