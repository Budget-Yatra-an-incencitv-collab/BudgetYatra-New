import React from 'react';

export default function CTASection({ onStartPlanning }) {
  return (
    <section className="by-cta-section">
      <h2>Your next adventure starts here</h2>
      <p>
        Join 50,000+ smart Indian travelers who plan better and spend less with BudgetYatra AI.
      </p>
      <button type="button" className="by-cta-btn-white" onClick={onStartPlanning}>
        Start Planning — It&apos;s Free →
      </button>
    </section>
  );
}
