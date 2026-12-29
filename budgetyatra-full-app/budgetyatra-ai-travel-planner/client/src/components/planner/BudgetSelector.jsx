import React from 'react';
import { BUDGET_CATEGORY_OPTIONS } from '../../utils/validation';

export default function BudgetSelector({ value, onChange, error }) {
  return (
    <div className="by-field by-field-full">
      <span className="by-field-label" id="budget-category-label">
        Budget Category
      </span>
      <div className="by-chip-group" role="radiogroup" aria-labelledby="budget-category-label">
        {BUDGET_CATEGORY_OPTIONS.map((option) => {
          const isActive = value === option.label || value === option.backendValue;
          return (
            <button
              key={option.label}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => onChange(option.label)}
              className={`by-chip ${isActive ? 'on' : ''}`}
            >
              {option.icon} {option.display}
            </button>
          );
        })}
      </div>
      {error && <span className="by-field-error">{error}</span>}
    </div>
  );
}
