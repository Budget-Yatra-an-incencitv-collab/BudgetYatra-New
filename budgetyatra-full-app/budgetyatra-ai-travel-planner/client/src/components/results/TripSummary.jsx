import React from 'react';
import { formatCurrency } from '../../utils/formatCurrency';

const STATUS_META = {
  within_budget: { label: '✓ Within Budget', className: 'by-status-within' },
  near_budget: { label: '⚠ Near Budget', className: 'by-status-near' },
  over_budget: { label: '! Over Budget', className: 'by-status-over' },
};

export default function TripSummary({ trip }) {
  if (!trip) return null;

  const {
    destination,
    days,
    travellers,
    travelType,
    accommodation,
    totalBudget,
    tripTitle,
    summary,
    estimatedTotalCost,
    budgetStatus,
  } = trip;

  const status = STATUS_META[budgetStatus] || STATUS_META.within_budget;
  const difference = (Number(totalBudget) || 0) - (Number(estimatedTotalCost) || 0);
  const perPersonPerDay =
    days > 0 && travellers > 0 ? Math.round((Number(estimatedTotalCost) || 0) / (days * travellers)) : 0;

  return (
    <>
      <div className="by-result-header">
        <div style={{ minWidth: 0 }}>
          <h2 className="by-result-trip-title">{tripTitle || `Trip to ${destination}`}</h2>
          <div className="by-result-trip-meta">
            {destination} · {days} {days === 1 ? 'Day' : 'Days'} · {travellers}{' '}
            {travellers === 1 ? 'Traveler' : 'Travelers'}
            {travelType ? ` · ${travelType}` : ''}
            {accommodation ? ` · ${accommodation}` : ''}
          </div>
          <div className="by-result-total">
            Estimated: {formatCurrency(estimatedTotalCost)} of {formatCurrency(totalBudget)} budget
          </div>
        </div>
        <span className={`by-status-badge ${status.className}`}>{status.label}</span>
      </div>

      <div className="by-result-body" style={{ paddingBottom: '0.5rem' }}>
        {summary && <p className="by-summary-text">{summary}</p>}

        <div className="by-kpi-grid">
          <div className="by-kpi-box">
            <div className="by-kpi-label">Total Budget</div>
            <div className="by-kpi-val">{formatCurrency(totalBudget)}</div>
          </div>

          <div className="by-kpi-box">
            <div className="by-kpi-label">Est. Expenditure</div>
            <div className="by-kpi-val" style={{ color: 'var(--teal)' }}>
              {formatCurrency(estimatedTotalCost)}
            </div>
          </div>

          <div className="by-kpi-box">
            <div className="by-kpi-label">{difference >= 0 ? 'Remaining Budget' : 'Over Budget By'}</div>
            <div className="by-kpi-val" style={{ color: difference >= 0 ? '#166534' : '#991B1B' }}>
              {formatCurrency(Math.abs(difference))}
            </div>
          </div>

          <div className="by-kpi-box">
            <div className="by-kpi-label">Est. Per Person / Day</div>
            <div className="by-kpi-val" style={{ color: 'var(--saffron)' }}>
              {formatCurrency(perPersonPerDay)}
            </div>
          </div>
        </div>

        <p
          style={{
            fontSize: '0.75rem',
            color: 'var(--muted)',
            background: '#FAFAF7',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            padding: '0.55rem 0.85rem',
            marginBottom: '1.5rem',
          }}
        >
          Note: All prices, stays, and recommendations are AI-generated estimates — not live booking quotes or verified availability.
        </p>
      </div>
    </>
  );
}
