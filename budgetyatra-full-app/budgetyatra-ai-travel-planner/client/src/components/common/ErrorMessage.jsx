import React from 'react';

export default function ErrorMessage({ title = 'Unable to complete request', message, errors, onRetry, onDismiss }) {
  const hasErrorsArray = Array.isArray(errors) && errors.length > 0;
  if (!message && !hasErrorsArray) return null;

  return (
    <div
      role="alert"
      style={{
        background: '#FEF2F2',
        border: '1px solid #FECACA',
        borderRadius: '12px',
        padding: '0.9rem 1.1rem',
        color: '#991B1B',
        fontSize: '0.84rem',
        lineHeight: 1.5,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
        <div style={{ minWidth: 0 }}>
          <strong style={{ display: 'block', fontWeight: 700, marginBottom: hasErrorsArray ? '0.35rem' : '0.15rem' }}>
            {title}
          </strong>
          {message && <p style={{ margin: 0 }}>{message}</p>}
          {hasErrorsArray && (
            <ul style={{ margin: '0.2rem 0 0', paddingLeft: '1.2rem' }}>
              {errors.map((err, idx) => (
                <li key={idx}>{err}</li>
              ))}
            </ul>
          )}
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            style={{
              background: 'none',
              border: 'none',
              color: '#991B1B',
              fontSize: '1.1rem',
              cursor: 'pointer',
              padding: '0 4px',
              lineHeight: 1,
            }}
          >
            ×
          </button>
        )}
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          style={{
            marginTop: '0.65rem',
            padding: '6px 14px',
            background: '#DC2626',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '8px',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          Try Again
        </button>
      )}
    </div>
  );
}
