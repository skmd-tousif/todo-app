import React from 'react';

function TodoItem({ todo, onToggle, onDelete }) {
  const getDueStatus = () => {
    if (todo.completed) return 'completed';
    if (!todo.dueDate) return 'no-due-date';
    
    const dueDateTime = new Date(`${todo.dueDate}T${todo.dueTime || '23:59'}`);
    const now = new Date();
    const timeDiff = dueDateTime - now;
    const hoursDiff = timeDiff / (1000 * 60 * 60);
    
    if (hoursDiff < 0) return 'overdue';
    if (hoursDiff < 24) return 'approaching';
    return 'future';
  };

  const dueStatus = getDueStatus();
  
  const formatDueDate = () => {
    if (!todo.dueDate) return 'No due date';
    
    const date = new Date(todo.dueDate);
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    const dateStr = date.toLocaleDateString('en-US', options);
    
    if (todo.dueTime) {
      const time = todo.dueTime.slice(0, 5); // Format as HH:MM
      return `${dateStr} at ${time}`;
    }
    return dateStr;
  };

  const getStatusIcon = () => {
    switch (dueStatus) {
      case 'overdue': return '🔴';
      case 'approaching': return '🟡';
      case 'completed': return '✅';
      case 'no-due-date': return '📅';
      default: return '🔵';
    }
  };

  const getStatusText = () => {
    switch (dueStatus) {
      case 'overdue': return 'Overdue';
      case 'approaching': return 'Due soon';
      case 'completed': return 'Completed';
      case 'no-due-date': return 'No due date';
      default: return 'Upcoming';
    }
  };

  return (
    <div className={`todo-item ${dueStatus}`}>
      <div className="todo-content">
        <div className="todo-main">
          <button 
            onClick={() => onToggle(todo.id)}
            className={`checkbox ${todo.completed ? 'checked' : ''}`}
            title={todo.completed ? 'Mark as not done' : 'Mark as done'}
          >
            {todo.completed ? '✓' : ''}
          </button>
          
          <div className="todo-text-container">
            <span className="todo-text">{todo.text}</span>
            <div className="todo-due">
              <span className="due-date">{formatDueDate()}</span>
              <span className="status-badge">
                <span className="status-icon">{getStatusIcon()}</span>
                <span className="status-text">{getStatusText()}</span>
              </span>
            </div>
          </div>
        </div>
        
        <div className="todo-actions">
          <button 
            onClick={() => onDelete(todo.id)}
            className="delete-btn"
            title="Delete task"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
}

export default TodoItem;