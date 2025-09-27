import React from 'react';

const FILTERS = {
  ALL: 'all',
  APPROACHING: 'approaching',
  OVERDUE: 'overdue',
  COMPLETED: 'completed',
  NO_DUE_DATE: 'no_due_date'
};

function FilterButtons({ currentFilter, onFilterChange }) {
  return (
    <div className="filter-buttons">
      <button 
        className={`filter-btn ${currentFilter === FILTERS.ALL ? 'active' : ''}`}
        onClick={() => onFilterChange(FILTERS.ALL)}
      >
        All Tasks
      </button>
      <button 
        className={`filter-btn ${currentFilter === FILTERS.APPROACHING ? 'active' : ''}`}
        onClick={() => onFilterChange(FILTERS.APPROACHING)}
      >
        ⏳ Due Soon
      </button>
      <button 
        className={`filter-btn ${currentFilter === FILTERS.OVERDUE ? 'active' : ''}`}
        onClick={() => onFilterChange(FILTERS.OVERDUE)}
      >
        🔴 Overdue
      </button>
      <button 
        className={`filter-btn ${currentFilter === FILTERS.COMPLETED ? 'active' : ''}`}
        onClick={() => onFilterChange(FILTERS.COMPLETED)}
      >
        ✅ Completed
      </button>
      <button 
        className={`filter-btn ${currentFilter === FILTERS.NO_DUE_DATE ? 'active' : ''}`}
        onClick={() => onFilterChange(FILTERS.NO_DUE_DATE)}
      >
        📅 No Due Date
      </button>
    </div>
  );
}

export { FILTERS };
export default FilterButtons;