import React, { useState } from 'react';
import { useTodos } from '../contexts/TodoContext';

function AddTodoForm() {
  const [text, setText] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const { addTodo } = useTodos();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      addTodo({
        text: text.trim(),
        dueDate: dueDate || null,
        dueTime: dueTime || null
      });
      setText('');
      setDueDate('');
      setDueTime('');
    }
  };

  const getMinDateTime = () => {
    const now = new Date();
    return now.toISOString().slice(0, 16);
  };

  return (
    <form onSubmit={handleSubmit} className="add-todo-form">
      <div className="form-row">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Task name..."
          required
          className="task-input"
        />
        <button type="submit" className="add-btn">
          Add Task
        </button>
      </div>
      
      <div className="form-row">
        <div className="date-time-inputs">
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="date-input"
          />
          <input
            type="time"
            value={dueTime}
            onChange={(e) => setDueTime(e.target.value)}
            className="time-input"
          />
        </div>
      </div>
    </form>
  );
}

export default AddTodoForm;