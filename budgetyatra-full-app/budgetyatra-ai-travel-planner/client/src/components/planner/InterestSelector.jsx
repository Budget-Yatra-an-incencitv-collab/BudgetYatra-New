import React from 'react';
import { INTEREST_OPTIONS } from '../../utils/validation';

export default function InterestSelector({ selected = [], onToggle, error }) {
  return (
    <div className="by-field by-field-full">
      <span className="by-field-label" id="interests-label">
        <span>Travel Interests</span>
        <span className="by-field-hint">
          {selected.length > 0 ? `${selected.length} selected` : 'Select at least one'}
        </span>
      </span>
      <div className="by-chip-group" role="group" aria-labelledby="interests-label">
        {INTEREST_OPTIONS.map((interest) => {
          const isSelected = selected.includes(interest);
          return (
            <button
              key={interest}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggle(interest)}
              className={`by-chip interest-chip ${isSelected ? 'on' : ''}`}
            >
              {isSelected ? '✓ ' : ''}{interest}
            </button>
          );
        })}
      </div>
      {error && <span className="by-field-error">{error}</span>}
    </div>
  );
}
