import React, { useState } from 'react';
import { Utensils, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import { loginUser } from '../services/db';
import './Login.css';

const Login = ({ onLogin, onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (email && password) {
      setIsLoading(true);

      let determinedRole = 'customer';
      if (email === 'habtamugetachew101@gmail.com') {
        determinedRole = 'admin';
      }

      let userDoc = await loginUser(email, password, determinedRole);

      if (!userDoc && determinedRole === 'customer') {
        userDoc = await loginUser(email, password, 'driver');
        if (userDoc) {
          determinedRole = 'driver';
        }
      }

      setIsLoading(false);

      if (userDoc) {
        onLogin(userDoc.name || email.split('@')[0], determinedRole);
      } else {
        setError('Invalid credentials or user not found.');
      }
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-split card animate-slide-up">

        {/* Left Side: Form */}
        <div className="login-form-side">
          <div className="brand">
            <div className="brand-icon">
              <Utensils size={28} color="white" />
            </div>
            <h2>FoodExpress</h2>
          </div>

          <div className="login-header-text">
            <h3>Welcome back</h3>
            <p>Enter your credentials to access the platform.</p>
          </div>

          {error && (
            <div className="error-message">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-content">

            <div className="input-wrapper">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail className="input-icon" size={18} />
                <input
                  type="email"
                  placeholder="user@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-wrapper">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock className="input-icon" size={18} />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary login-submit-btn" disabled={isLoading}>
              {isLoading ? 'Signing In...' : <><span style={{ marginRight: '8px' }}>Sign In</span> <ArrowRight size={18} /></>}
            </button>

            <div className="switch-auth">
              <p>Don't have an account? <span className="switch-auth-link" onClick={onSwitchToRegister}>Register</span></p>
            </div>
          </form>
        </div>

        {/* Right Side Image */}
        <div className="login-image-side">
          <div className="image-overlay">
            <div className="overlay-content animate-float">
              <h2>Delicious food, delivered fast.</h2>
              <p>Whether you're managing orders, delivering meals, or satisfying your cravings, we've got you covered.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
