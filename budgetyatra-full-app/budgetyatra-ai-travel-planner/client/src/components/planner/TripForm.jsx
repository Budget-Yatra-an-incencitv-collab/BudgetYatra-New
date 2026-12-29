import React, { useState } from 'react';
import TravelTypeSelector from './TravelTypeSelector';
import BudgetSelector from './BudgetSelector';
import InterestSelector from './InterestSelector';
import ErrorMessage from '../common/ErrorMessage';
import { validateTripForm } from '../../utils/validation';

export default function TripForm({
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
  const [fieldErrors, setFieldErrors] = useState({});

  const updateField = (name, value) => {
    onChangeValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (apiError || (serverErrors && serverErrors.length > 0)) {
      onClearErrors();
    }
  };

  const handleInterestToggle = (interest) => {
    onChangeValues((prev) => {
      const exists = prev.interests.includes(interest);
      const updated = exists
        ? prev.interests.filter((item) => item !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests: updated };
    });
    if (fieldErrors.interests) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.interests;
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLoading) return;

    const { isValid, fieldErrors: nextErrors, payload } = validateTripForm(formValues);
    if (!isValid) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    onSubmit(payload);
  };

  return (
    <div id="planner" className="by-planner-card fade-up delay-3">
      <div className="by-planner-top">
        <span className="by-planner-label">Trip Planner</span>
        <span className="by-planner-ai-badge">✦ AI-Powered</span>
      </div>

      {(apiError || (serverErrors && serverErrors.length > 0)) && (
        <div style={{ marginBottom: '1rem' }}>
          <ErrorMessage
            title={serverErrors?.length ? 'Please check your trip details' : 'Could not generate trip'}
            message={serverErrors?.length ? '' : apiError}
            errors={serverErrors}
            onDismiss={onClearErrors}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="by-form-grid">
          <div className="by-field">
            <label htmlFor="dest-input">Destination</label>
            <input
              ref={destInputRef}
              type="text"
              id="dest-input"
              name="destination"
              value={formValues.destination}
              onChange={(e) => updateField('destination', e.target.value)}
              placeholder="e.g. Goa, Manali, Kerala…"
              autoComplete="off"
              className={`${highlightDest ? 'by-input-highlight' : ''} ${fieldErrors.destination ? 'by-input-error' : ''}`}
              aria-invalid={Boolean(fieldErrors.destination)}
            />
            {fieldErrors.destination && <span className="by-field-error">{fieldErrors.destination}</span>}
          </div>

          <div className="by-field">
            <label htmlFor="budget-input">Total Budget (₹)</label>
            <input
              type="number"
              id="budget-input"
              name="totalBudget"
              value={formValues.totalBudget}
              onChange={(e) => updateField('totalBudget', e.target.value)}
              placeholder="e.g. 15000"
              min="500"
              step="100"
              className={fieldErrors.totalBudget ? 'by-input-error' : ''}
              aria-invalid={Boolean(fieldErrors.totalBudget)}
            />
            {fieldErrors.totalBudget && <span className="by-field-error">{fieldErrors.totalBudget}</span>}
          </div>

          <div className="by-field">
            <label htmlFor="days-input">Number of Days</label>
            <input
              type="number"
              id="days-input"
              name="days"
              value={formValues.days}
              onChange={(e) => updateField('days', e.target.value)}
              placeholder="e.g. 5"
              min="1"
              max="30"
              step="1"
              className={fieldErrors.days ? 'by-input-error' : ''}
              aria-invalid={Boolean(fieldErrors.days)}
            />
            {fieldErrors.days && <span className="by-field-error">{fieldErrors.days}</span>}
          </div>

          <div className="by-field">
            <label htmlFor="travelers-input">No. of Travelers</label>
            <input
              type="number"
              id="travelers-input"
              name="travellers"
              value={formValues.travellers}
              onChange={(e) => updateField('travellers', e.target.value)}
              placeholder="e.g. 2"
              min="1"
              max="50"
              step="1"
              className={fieldErrors.travellers ? 'by-input-error' : ''}
              aria-invalid={Boolean(fieldErrors.travellers)}
            />
            {fieldErrors.travellers && <span className="by-field-error">{fieldErrors.travellers}</span>}
          </div>

          <TravelTypeSelector
            value={formValues.travelType}
            onChange={(val) => updateField('travelType', val)}
            error={fieldErrors.travelType}
          />

          <BudgetSelector
            value={formValues.accommodation}
            onChange={(val) => updateField('accommodation', val)}
            error={fieldErrors.accommodation}
          />

          <InterestSelector
            selected={formValues.interests}
            onToggle={handleInterestToggle}
            error={fieldErrors.interests}
          />
        </div>

        <button type="submit" className="by-plan-btn" disabled={isLoading}>
          {isLoading ? (
            <>
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  border: '2px solid rgba(255,255,255,0.4)',
                  borderTopColor: '#FFFFFF',
                  animation: 'bySpin 0.8s linear infinite',
                  display: 'inline-block',
                }}
                aria-hidden="true"
              />
              Generating Your AI Trip Plan…
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              Generate AI Trip Plan — Free
            </>
          )}
        </button>
      </form>
    </div>
  );
}
