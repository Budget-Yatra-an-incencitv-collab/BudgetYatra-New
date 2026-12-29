import React from 'react';

export default function TravelTips({
  hotelRecommendations = [],
  foodRecommendations = [],
  transportationSuggestions = [],
  hiddenGems = [],
  travelTips = [],
}) {
  const hasAny =
    hotelRecommendations.length > 0 ||
    foodRecommendations.length > 0 ||
    transportationSuggestions.length > 0 ||
    hiddenGems.length > 0 ||
    travelTips.length > 0;

  if (!hasAny) return null;

  return (
    <div style={{ marginTop: '1.75rem', display: 'grid', gap: '1rem' }}>
      {(hotelRecommendations.length > 0 || foodRecommendations.length > 0) && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '12px',
          }}
        >
          {hotelRecommendations.length > 0 && (
            <div className="by-day-card">
              <div className="by-budget-title" style={{ marginBottom: '0.6rem' }}>
                🏨 Hotel Recommendations (Est.)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {hotelRecommendations.map((hotel, idx) => (
                  <div
                    key={`${hotel.name}-${idx}`}
                    style={{
                      fontSize: '0.82rem',
                      paddingBottom: idx < hotelRecommendations.length - 1 ? '0.55rem' : 0,
                      borderBottom: idx < hotelRecommendations.length - 1 ? '1px solid var(--border)' : 'none',
                    }}
                  >
                    <div style={{ fontWeight: 600, color: 'var(--dark)' }}>{hotel.name}</div>
                    <div style={{ color: 'var(--muted)', fontSize: '0.76rem', marginTop: 2 }}>
                      {[hotel.area, hotel.category, hotel.estimatedPricePerNight].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {foodRecommendations.length > 0 && (
            <div className="by-day-card">
              <div className="by-budget-title" style={{ marginBottom: '0.6rem' }}>
                🍽 Food Recommendations
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {foodRecommendations.map((food, idx) => (
                  <div
                    key={`${food.name}-${idx}`}
                    style={{
                      fontSize: '0.82rem',
                      paddingBottom: idx < foodRecommendations.length - 1 ? '0.55rem' : 0,
                      borderBottom: idx < foodRecommendations.length - 1 ? '1px solid var(--border)' : 'none',
                    }}
                  >
                    <div style={{ fontWeight: 600, color: 'var(--dark)' }}>{food.name}</div>
                    <div style={{ color: 'var(--muted)', fontSize: '0.76rem', marginTop: 2 }}>
                      {[food.specialty, food.estimatedCost].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {transportationSuggestions.length > 0 && (
        <div className="by-day-card">
          <div className="by-budget-title" style={{ marginBottom: '0.5rem' }}>
            🚌 Transportation Suggestions
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.82rem', color: 'var(--mid)', lineHeight: 1.65 }}>
            {transportationSuggestions.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {hiddenGems.length > 0 && (
        <div
          className="by-day-card"
          style={{ background: 'var(--teal-pale)', borderColor: 'rgba(15, 118, 110, 0.18)' }}
        >
          <div className="by-budget-title" style={{ color: 'var(--teal)', marginBottom: '0.5rem' }}>
            📍 Hidden Gems
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.82rem', color: 'var(--dark)', lineHeight: 1.65 }}>
            {hiddenGems.map((gem, idx) => (
              <li key={idx}>{gem}</li>
            ))}
          </ul>
        </div>
      )}

      {travelTips.length > 0 && (
        <div
          className="by-day-card"
          style={{ background: 'var(--saffron-light)', borderColor: 'rgba(249, 115, 22, 0.22)' }}
        >
          <div className="by-budget-title" style={{ color: '#C2410C', marginBottom: '0.5rem' }}>
            💡 Travel &amp; Budget Tips
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.82rem', color: 'var(--dark)', lineHeight: 1.65 }}>
            {travelTips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
