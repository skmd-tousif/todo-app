import React from 'react';
import TodoItem from './TodoItem';
import { useTodos } from '../contexts/TodoContext';
import { FILTERS } from './FilterButtons';

function TodoList({ currentFilter }) {
  const { todos, toggleTodo, deleteTodo } = useTodos();

  const filterTodos = (todos) => {
    const now = new Date();
    
    return todos.filter(todo => {
      // For completed filter, show only completed tasks
      if (currentFilter === FILTERS.COMPLETED) {
        return todo.completed;
      }
      
      // For all other filters, exclude completed tasks (unless it's the completed filter)
      if (todo.completed && currentFilter !== FILTERS.COMPLETED) {
        return false;
      }
      
      // Handle different filters
      switch (currentFilter) {
        case FILTERS.ALL:
          // Show all non-completed tasks (including those with no due date)
          return true;
          
        case FILTERS.APPROACHING:
          // Only show tasks with due date that are approaching (within 24 hours)
          if (!todo.dueDate) return false;
          const dueDateTimeApproaching = new Date(`${todo.dueDate}T${todo.dueTime || '23:59'}`);
          const timeDiffApproaching = dueDateTimeApproaching - now;
          const hoursDiffApproaching = timeDiffApproaching / (1000 * 60 * 60);
          return hoursDiffApproaching >= 0 && hoursDiffApproaching < 24;
          
        case FILTERS.OVERDUE:
          // Only show tasks with due date that are overdue
          if (!todo.dueDate) return false;
          const dueDateTimeOverdue = new Date(`${todo.dueDate}T${todo.dueTime || '23:59'}`);
          const timeDiffOverdue = dueDateTimeOverdue - now;
          return timeDiffOverdue < 0;
          
        case FILTERS.NO_DUE_DATE:
          // Only show tasks with no due date
          return !todo.dueDate;
          
        default:
          return true;
      }
    });
  };

  const filteredTodos = filterTodos(todos);
  
  // Sort todos: overdue first, then approaching, then by due date, then no due date
  const sortedTodos = filteredTodos.sort((a, b) => {
    // Helper function to get priority weight for sorting
    const getPriorityWeight = (todo) => {
      if (!todo.dueDate) return 4; // No due date - lowest priority
      
      const dueDateTime = new Date(`${todo.dueDate}T${todo.dueTime || '23:59'}`);
      const now = new Date();
      const timeDiff = dueDateTime - now;
      
      if (timeDiff < 0) return 1; // Overdue - highest priority
      if (timeDiff < 24 * 60 * 60 * 1000) return 2; // Approaching (within 24h)
      return 3; // Future tasks
    };
    
    const aWeight = getPriorityWeight(a);
    const bWeight = getPriorityWeight(b);
    
    // If same priority category, sort by due date
    if (aWeight === bWeight) {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      
      const aDue = new Date(`${a.dueDate}T${a.dueTime || '23:59'}`);
      const bDue = new Date(`${b.dueDate}T${b.dueTime || '23:59'}`);
      return aDue - bDue;
    }
    
    return aWeight - bWeight;
  });

  // Count tasks by status for statistics
  const taskStats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    pending: todos.filter(t => !t.completed).length,
    overdue: todos.filter(t => {
      if (t.completed || !t.dueDate) return false;
      const dueDateTime = new Date(`${t.dueDate}T${t.dueTime || '23:59'}`);
      return dueDateTime < new Date();
    }).length,
    approaching: todos.filter(t => {
      if (t.completed || !t.dueDate) return false;
      const dueDateTime = new Date(`${t.dueDate}T${t.dueTime || '23:59'}`);
      const timeDiff = dueDateTime - new Date();
      return timeDiff >= 0 && timeDiff < 24 * 60 * 60 * 1000;
    }).length,
    noDueDate: todos.filter(t => !t.completed && !t.dueDate).length
  };

  return (
    <div className="todo-list">
      <div className="todo-stats">
        <span>Showing {sortedTodos.length} of {todos.length} tasks</span>
        {taskStats.pending > 0 && (
          <div className="stats-details">
            <span className="pending-count">{taskStats.pending} pending</span>
            {taskStats.overdue > 0 && (
              <span className="overdue-count">• {taskStats.overdue} overdue</span>
            )}
            {taskStats.approaching > 0 && (
              <span className="approaching-count">• {taskStats.approaching} due soon</span>
            )}
            {taskStats.noDueDate > 0 && (
              <span className="no-due-count">• {taskStats.noDueDate} no due date</span>
            )}
          </div>
        )}
      </div>
      
      {sortedTodos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
        />
      ))}
      
      {sortedTodos.length === 0 && (
        <div className="empty-state">
          <p>No tasks found for this filter. 📝</p>
          <p>Add a new task or try a different filter!</p>
        </div>
      )}
    </div>
  );
}

export default TodoList;