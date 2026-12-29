import React from 'react';
import { formatCurrency } from '../../utils/formatCurrency';

export default function ExpenseBreakdown({ expenseBreakdown, totalBudget, estimatedTotalCost }) {
  if (!expenseBreakdown) return null;

  const stay = Number(expenseBreakdown.stay) || 0;
  const food = Number(expenseBreakdown.food) || 0;
  const transport = Number(expenseBreakdown.transport) || 0;
  const activities = Number(expenseBreakdown.activities) || 0;
  const miscellaneous = Number(expenseBreakdown.miscellaneous) || 0;

  const safeEst = Number(estimatedTotalCost) || stay + food + transport + activities + miscellaneous;
  const safeBudget = Number(totalBudget) || 0;
  const usagePct = safeBudget > 0 ? Math.round((safeEst / safeBudget) * 100) : 0;
  const barWidthPct = Math.min(100, Math.max(0, usagePct));

  let progressColor = '#0F766E';
  if (usagePct > 100) progressColor = '#DC2626';
  else if (usagePct >= 90) progressColor = '#F97316';

  const rows = [
    { label: '🏨 Hotels and Stay', amount: stay, color: '#0F766E' },
    { label: '🍽 Food and Drinks', amount: food, color: '#F97316' },
    { label: '🚌 Local Transport', amount: transport, color: '#6366F1' },
    { label: '🎡 Attractions', amount: activities, color: '#F59E0B' },
    { label: '🛍 Miscellaneous', amount: miscellaneous, color: '#EC4899' },
  ];

  return (
    <div className="by-budget-section">
      <div className="by-budget-title">Budget Breakdown</div>

      {rows.map((row) => {
        const sharePct = safeEst > 0 ? Math.round((row.amount / safeEst) * 100) : 0;
        return (
          <div key={row.label} className="by-brow">
            <span className="by-brow-label">{row.label}</span>
            <div className="by-brow-bar" aria-hidden="true">
              <div
                className="by-brow-fill"
                style={{ width: `${Math.min(100, sharePct)}%`, background: row.color }}
              />
            </div>
            <span className="by-brow-amt">
              {formatCurrency(row.amount)}
              <span className="by-brow-pct">({sharePct}%)</span>
            </span>
          </div>
        );
      })}

      <div
        style={{
          marginTop: '1rem',
          paddingTop: '0.9rem',
          borderTop: '1px solid var(--border)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: 'var(--mid)',
            marginBottom: '0.4rem',
          }}
        >
          <span>Budget Utilization</span>
          <span style={{ color: progressColor }}>
            {usagePct}% ({formatCurrency(safeEst)} / {formatCurrency(safeBudget)})
          </span>
        </div>
        <div
          className="by-brow-bar"
          role="progressbar"
          aria-valuenow={Math.min(100, usagePct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Budget utilization"
        >
          <div
            className="by-brow-fill"
            style={{ width: `${barWidthPct}%`, background: progressColor }}
          />
        </div>
      </div>
    </div>
  );
}
