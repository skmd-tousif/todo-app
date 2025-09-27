import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

function AuthForm({ mode, onToggleMode }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const { login, signup, currentUser } = useAuth();

  // Show success message after registration
  useEffect(() => {
    if (currentUser && mode === 'register' && !currentUser.emailVerified) {
      setSuccess('Account created! Verification email sent. Please check your inbox.');
    }
  }, [currentUser, mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (mode === 'register' && password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    if (password.length < 6) {
      return setError('Password should be at least 6 characters');
    }

    try {
      setError('');
      setSuccess('');
      setLoading(true);
      
      if (mode === 'login') {
        await login(email, password);
        setSuccess('Login successful!');
      } else {
        await signup(email, password);
        // Success message will be set by the useEffect above
      }
    } catch (error) {
      switch (error.code) {
        case 'auth/email-already-in-use':
          setError('This email is already registered. Please login instead.');
          break;
        case 'auth/invalid-email':
          setError('Invalid email address.');
          break;
        case 'auth/weak-password':
          setError('Password is too weak. Please choose a stronger password.');
          break;
        case 'auth/user-not-found':
          setError('No account found with this email. Please register first.');
          break;
        case 'auth/wrong-password':
          setError('Incorrect password. Please try again.');
          break;
        case 'auth/too-many-requests':
          setError('Too many attempts. Please try again later.');
          break;
        default:
          setError('Failed to ' + (mode === 'login' ? 'login' : 'register') + '. ' + error.message);
      }
      console.error('Authentication error:', error);
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-form">
      {mode === 'register' && (
        <div className="verification-notice">
          <h4>📧 Email Verification Required</h4>
          <p>After registering, you'll receive a verification email. 
             <strong> Unverified accounts are automatically deleted after 7 days.</strong>
          </p>
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
          />
        </div>
        
        <div className="form-group">
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
            minLength={6}
          />
        </div>

        {mode === 'register' && (
          <div className="form-group">
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={loading}
              minLength={6}
            />
          </div>
        )}

        {error && (
          <div className="error-message">
            <strong>Error:</strong> {error}
          </div>
        )}
        
        {success && (
          <div className="success-message">
            <strong>Success:</strong> {success}
          </div>
        )}

        <button 
          type="submit" 
          disabled={loading}
          className="auth-button"
        >
          {loading ? 'Processing...' : (mode === 'login' ? 'Login' : 'Register')}
        </button>
      </form>

      <div className="auth-toggle">
        <button 
          onClick={onToggleMode} 
          className="toggle-button"
          type="button"
          disabled={loading}
        >
          {mode === 'login' 
            ? "Don't have an account? Register here" 
            : "Already have an account? Login here"}
        </button>
      </div>
    </div>
  );
}

export default AuthForm;