import React from 'react';
import { TRAVEL_TYPE_OPTIONS } from '../../utils/validation';

export default function TravelTypeSelector({ value, onChange, error }) {
  return (
    <div className="by-field by-field-full">
      <span className="by-field-label" id="travel-type-label">
        Travel Type
      </span>
      <div className="by-chip-group" role="radiogroup" aria-labelledby="travel-type-label">
        {TRAVEL_TYPE_OPTIONS.map((type) => {
          const isActive = value === type;
          return (
            <button
              key={type}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => onChange(type)}
              className={`by-chip ${isActive ? 'on' : ''}`}
            >
              {type}
            </button>
          );
        })}
      </div>
      {error && <span className="by-field-error">{error}</span>}
    </div>
  );
}
