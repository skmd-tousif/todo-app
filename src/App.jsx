import React from 'react';
import { HashRouter as Router } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { TodoProvider } from './contexts/TodoContext';
import Home from './pages/Home';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <TodoProvider>
          <div className="App">
            <Home />
          </div>
        </TodoProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;