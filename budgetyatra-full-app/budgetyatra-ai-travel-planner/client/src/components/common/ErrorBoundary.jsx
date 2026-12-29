import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Unhandled Application Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            background: '#FAFAF7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid rgba(28,25,23,0.09)',
              borderRadius: '20px',
              padding: '2rem',
              maxWidth: '420px',
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 12px 48px rgba(0,0,0,0.08)',
            }}
          >
            <h2
              style={{
                fontFamily: '"Playfair Display", serif',
                fontSize: '1.5rem',
                fontWeight: 700,
                color: '#1C1917',
                marginBottom: '0.5rem',
              }}
            >
              Something went wrong
            </h2>
            <p style={{ fontSize: '0.88rem', color: '#78716C', marginBottom: '1.25rem', lineHeight: 1.6 }}>
              An unexpected error occurred while displaying this page.
            </p>
            <button
              type="button"
              onClick={() => { window.location.href = '/'; }}
              className="by-btn-primary"
              style={{ width: '100%' }}
            >
              Return to BudgetYatra
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
