import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthForm from '../components/AuthForm';

function Login() {
  const [mode, setMode] = useState('login');

  const toggleMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
  };

  return (
    <div className="auth-page">
      <h1>Todo App</h1>
      <AuthForm mode={mode} onToggleMode={toggleMode} />
      <Link to="/" className="back-link">← Back to App</Link>
    </div>
  );
}

export default Login;