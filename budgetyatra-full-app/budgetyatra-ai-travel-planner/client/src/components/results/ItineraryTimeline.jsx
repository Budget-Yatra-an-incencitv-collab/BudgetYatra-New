import React from 'react';
import { formatCurrency } from '../../utils/formatCurrency';

export default function ItineraryTimeline({ itinerary }) {
  if (!Array.isArray(itinerary) || itinerary.length === 0) return null;

  return (
    <div style={{ marginTop: '1.25rem' }}>
      <div className="by-budget-title">Day-Wise Itinerary ({itinerary.length} {itinerary.length === 1 ? 'Day' : 'Days'})</div>

      <div className="by-itin-grid">
        {itinerary.map((day, idx) => (
          <article key={`${day.day}-${idx}`} className="by-day-card">
            <div className="by-day-header">
              <span className="by-day-num">Day {day.day}</span>
              <span className="by-day-cost">Est. {formatCurrency(day.estimatedCost)}</span>
            </div>

            <h3 className="by-day-title">{day.title}</h3>

            <div className="by-day-slots">
              <p className="by-day-slot">
                <strong>🌅 Morning:</strong> {day.morning}
              </p>
              <p className="by-day-slot">
                <strong>☀️ Afternoon:</strong> {day.afternoon}
              </p>
              <p className="by-day-slot">
                <strong>🌙 Evening:</strong> {day.evening}
              </p>
            </div>

            {day.foodSuggestion && (
              <div className="by-day-tags">
                <span className="by-dtag by-dtag-f">🍽 {day.foodSuggestion}</span>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
