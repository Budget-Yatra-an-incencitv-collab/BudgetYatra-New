import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import ErrorMessage from '../common/ErrorMessage';

const BADGE_META = {
  within_budget: { label: 'Within Budget', bg: '#DCFCE7', color: '#166534' },
  near_budget: { label: 'Near Budget', bg: '#FFEDD5', color: '#9A3412' },
  over_budget: { label: 'Over Budget', bg: '#FEE2E2', color: '#991B1B' },
};

export default function PreviousTrips({ trips = [], isLoading, error, onRetry, activeTripId }) {
  const navigate = useNavigate();

  return (
    <section id="previous-trips" className="by-section" style={{ paddingTop: '3.25rem', paddingBottom: '3.25rem' }}>
      <div className="by-sec-inner" style={{ maxWidth: '1000px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div>
            <div className="by-sec-eyebrow">Your History</div>
            <h2 className="by-sec-title" style={{ marginBottom: '0.25rem', fontSize: 'clamp(1.45rem, 2.8vw, 2rem)' }}>
              Previous Trips
            </h2>
            <p className="by-sec-sub" style={{ fontSize: '0.86rem' }}>
              Trips saved privately in your current browser session. Click any trip to reopen it.
            </p>
          </div>
          {onRetry && !isLoading && (
            <button
              type="button"
              onClick={onRetry}
              className="by-btn-outline"
              style={{ flex: 'none', minWidth: 'auto', padding: '8px 14px', fontSize: '0.8rem' }}
            >
              ↻ Refresh
            </button>
          )}
        </div>

        {error && (
          <div style={{ marginBottom: '1rem' }}>
            <ErrorMessage
              title="Couldn't load saved trips"
              message={error}
              onRetry={onRetry}
            />
          </div>
        )}

        {isLoading ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '14px',
            }}
          >
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="by-day-card"
                style={{ background: '#FFFFFF', height: '126px', opacity: 0.65 }}
                aria-hidden="true"
              >
                <div style={{ height: 14, width: '55%', background: '#E7E5E4', borderRadius: 6, marginBottom: 10 }} />
                <div style={{ height: 12, width: '80%', background: '#F5F5F4', borderRadius: 6, marginBottom: 16 }} />
                <div style={{ height: 10, width: '40%', background: '#F5F5F4', borderRadius: 6 }} />
              </div>
            ))}
          </div>
        ) : !trips.length ? (
          <div
            style={{
              background: '#FFFFFF',
              border: '1px dashed var(--border)',
              borderRadius: '16px',
              padding: '2rem',
              textAlign: 'center',
              color: 'var(--muted)',
              fontSize: '0.88rem',
            }}
          >
            No saved trips in this browser session yet. Generate your first AI itinerary above!
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
              gap: '14px',
            }}
          >
            {trips.map((trip) => {
              const badge = BADGE_META[trip.budgetStatus] || BADGE_META.within_budget;
              const isActive = activeTripId === trip._id;
              return (
                <button
                  key={trip._id}
                  type="button"
                  onClick={() => navigate(`/trips/${trip._id}`)}
                  className="by-dest-card"
                  style={{
                    padding: '1.1rem',
                    borderColor: isActive ? 'var(--saffron)' : 'var(--border)',
                    boxShadow: isActive ? '0 0 0 2px rgba(249,115,22,0.18)' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '0.4rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--dark)' }}>
                      {trip.destination}
                    </span>
                    <span
                      style={{
                        fontSize: '0.66rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '999px',
                        background: badge.bg,
                        color: badge.color,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {badge.label}
                    </span>
                  </div>

                  {trip.tripTitle && (
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--mid)',
                        marginBottom: '0.45rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {trip.tripTitle}
                    </div>
                  )}

                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '0.65rem' }}>
                    {trip.days} {trip.days === 1 ? 'Day' : 'Days'} · {trip.travellers} {trip.travellers === 1 ? 'Traveler' : 'Travelers'}
                    {trip.travelType ? ` · ${trip.travelType}` : ''}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.76rem',
                      paddingTop: '0.6rem',
                      borderTop: '1px solid var(--border)',
                    }}
                  >
                    <span style={{ color: 'var(--dark)', fontWeight: 600 }}>
                      {formatCurrency(trip.estimatedTotalCost)} / {formatCurrency(trip.totalBudget)}
                    </span>
                    <span style={{ color: 'var(--saffron)', fontWeight: 600 }}>
                      {formatDate(trip.createdAt)} →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
