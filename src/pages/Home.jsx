import React, { useState } from 'react';
import { useTodos } from '../contexts/TodoContext';
import { useAuth } from '../contexts/AuthContext';
import TodoList from '../components/TodoList';
import Header from '../components/Header';
import AuthForm from '../components/AuthForm';
import AddTodoForm from '../components/AddTodoForm';
import FilterButtons, { FILTERS } from '../components/FilterButtons';

function Home() {
  const [authMode, setAuthMode] = useState('login');
  const [currentFilter, setCurrentFilter] = useState(FILTERS.ALL);
  const { currentUser } = useAuth();

  const toggleAuthMode = () => {
    setAuthMode(authMode === 'login' ? 'register' : 'login');
  };

  return (
    <div className="app">
      <Header />
      <main className="main-content">
        {!currentUser ? (
          <div className="guest-welcome">
            <div className="auth-section">
              <h2>{authMode === 'login' ? 'Login to Save Your Todos' : 'Create an Account'}</h2>
              <AuthForm mode={authMode} onToggleMode={toggleAuthMode} />
            </div>
            
            <div className="guest-notice">
              <h3>Try it out as Guest</h3>
              <p>You can use the app below, but your todos will only be saved locally. 
                 Register or login to save them permanently!</p>
            </div>
          </div>
        ) : (
          <div className="user-welcome">
            <h2>Welcome back! Your tasks are being saved to the cloud. ☁️</h2>
          </div>
        )}

        {/* Add Todo Form */}
        <AddTodoForm />

        {/* Filter Buttons */}
        <FilterButtons 
          currentFilter={currentFilter} 
          onFilterChange={setCurrentFilter} 
        />

        {/* Todo List */}
        <TodoList currentFilter={currentFilter} />
        
        {!currentUser && (
          <div className="guest-reminder">
            <p>🔒 <strong>Guest Mode:</strong> Your tasks are stored locally and will be lost if you refresh the page.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Home;