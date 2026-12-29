import React, { useState } from 'react';
import { getReadableApiError } from '../../api/tripApi';

export default function TripActions({ trip, onCreateShareLink, onPlanAnother, isSharedView = false }) {
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const handleDownload = async () => {
    if (!trip || downloading) return;
    try {
      setDownloading(true);
      const { generateTripPDF } = await import('../../utils/generatePDF');
      generateTripPDF(trip);
      showFeedback('success', 'Your PDF trip plan has been downloaded.');
    } catch (err) {
      console.error('PDF generation failed:', err);
      showFeedback('error', 'Failed to generate PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    if (!trip || sharing) return;
    try {
      setSharing(true);
      let shareUrl = window.location.href;

      if (!isSharedView && onCreateShareLink) {
        shareUrl = await onCreateShareLink(trip);
      }

      if (navigator.share) {
        try {
          await navigator.share({
            title: trip.tripTitle || `BudgetYatra Trip to ${trip.destination}`,
            text: `Check out my ${trip.days}-day budget trip plan to ${trip.destination} on BudgetYatra!`,
            url: shareUrl,
          });
          showFeedback('success', 'Trip link shared successfully!');
          return;
        } catch (shareErr) {
          if (shareErr?.name === 'AbortError') return;
        }
      }

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareUrl);
        showFeedback('success', 'Shareable trip link copied to clipboard!');
      } else {
        window.prompt('Copy your shareable trip link:', shareUrl);
      }
    } catch (err) {
      showFeedback('error', getReadableApiError(err, 'Unable to share this trip right now.'));
    } finally {
      setSharing(false);
    }
  };

  return (
    <div>
      <div className="by-result-actions">
        <button
          type="button"
          className="by-btn-outline"
          onClick={handleDownload}
          disabled={downloading}
        >
          {downloading ? '⏳ Preparing PDF…' : '📥 Download Plan'}
        </button>

        <button
          type="button"
          className="by-btn-outline"
          onClick={handleShare}
          disabled={sharing}
        >
          {sharing ? '⏳ Creating Link…' : '🔗 Share Trip'}
        </button>

        <button
          type="button"
          className="by-btn-primary"
          onClick={onPlanAnother}
        >
          ✨ Plan Another Trip
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          style={{
            marginTop: '0.75rem',
            padding: '0.6rem 0.9rem',
            borderRadius: '10px',
            fontSize: '0.8rem',
            fontWeight: 500,
            background: feedback.type === 'success' ? '#F0FDF4' : '#FEF2F2',
            color: feedback.type === 'success' ? '#166534' : '#991B1B',
            border: `1px solid ${feedback.type === 'success' ? '#BBF7D0' : '#FECACA'}`,
          }}
        >
          {feedback.message}
        </div>
      )}
    </div>
  );
}
