import React from 'react';
import TripForm from '../planner/TripForm';
import Statistics from './Statistics';

export default function Hero({
  formValues,
  onChangeValues,
  onSubmit,
  isLoading,
  apiError,
  serverErrors,
  onClearErrors,
  destInputRef,
  highlightDest,
}) {
  return (
    <section className="by-hero" id="top">
      <div className="by-hero-circle1" aria-hidden="true" />
      <div className="by-hero-circle2" aria-hidden="true" />
      <div className="by-hero-dots" aria-hidden="true" />

      <div className="by-hero-inner">
        <div className="by-hero-badge fade-up">
          <span className="by-hero-badge-dot" aria-hidden="true" />
          AI-Powered · Built for India · Free to Use
        </div>

        <h1 className="by-hero-title fade-up delay-1">
          Plan your <em>dream trip</em>
          <br />
          within your <span className="by-underline-text">budget</span>
        </h1>

        <p className="by-hero-sub fade-up delay-2">
          Enter your destination, budget &amp; number of days. Our AI instantly generates a
          complete itinerary, hotel recommendations, food guide, cost breakdown &amp; hidden
          gems — all within your budget.
        </p>

        <TripForm
          formValues={formValues}
          onChangeValues={onChangeValues}
          onSubmit={onSubmit}
          isLoading={isLoading}
          apiError={apiError}
          serverErrors={serverErrors}
          onClearErrors={onClearErrors}
          destInputRef={destInputRef}
          highlightDest={highlightDest}
        />

        <Statistics />
      </div>
    </section>
  );
}
