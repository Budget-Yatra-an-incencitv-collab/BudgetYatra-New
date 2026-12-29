import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import TripSummary from '../components/results/TripSummary';
import ExpenseBreakdown from '../components/results/ExpenseBreakdown';
import ItineraryTimeline from '../components/results/ItineraryTimeline';
import TravelTips from '../components/results/TravelTips';
import TripActions from '../components/results/TripActions';
import PreviousTrips from '../components/results/PreviousTrips';
import Loader from '../components/common/Loader';
import {
  fetchTripByIdApi,
  fetchAllTripsApi,
  enableTripShareApi,
  getReadableApiError,
} from '../api/tripApi';

export default function TripDetailPage() {
  const { tripId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const shareToken = searchParams.get('share') || '';

  const [trip, setTrip] = useState(null);
  const [previousTrips, setPreviousTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError('');
      const tripRes = await fetchTripByIdApi(tripId, shareToken);
      if (tripRes?.success && tripRes.data) {
        setTrip(tripRes.data);
      } else {
        setError(tripRes?.message || 'Unable to load this trip plan.');
      }

      if (!shareToken) {
        try {
          const listRes = await fetchAllTripsApi();
          if (listRes?.success && Array.isArray(listRes.data)) {
            setPreviousTrips(listRes.data);
          }
        } catch {
          // Non-critical history list failure
        }
      }
    } catch (err) {
      setError(getReadableApiError(err, 'Failed to load this saved trip.'));
    } finally {
      setIsLoading(false);
    }
  }, [tripId, shareToken]);

  useEffect(() => {
    if (tripId) {
      loadData();
    }
  }, [tripId, loadData]);

  const handleCreateShareLink = async (targetTrip) => {
    if (targetTrip.isShared && targetTrip.shareToken) {
      return `${window.location.origin}/trips/${targetTrip._id}?share=${targetTrip.shareToken}`;
    }
    const res = await enableTripShareApi(targetTrip._id);
    if (res?.success && res.data?.shareToken) {
      setTrip((prev) => (prev ? { ...prev, isShared: true, shareToken: res.data.shareToken } : prev));
      return `${window.location.origin}/trips/${targetTrip._id}?share=${res.data.shareToken}`;
    }
    throw new Error(res?.message || 'Could not generate a share link.');
  };

  const handlePlanAnother = () => {
    navigate('/', { state: { scrollToPlanner: true } });
  };

  return (
    <div style={{ paddingTop: '88px', paddingBottom: '2rem', minHeight: '75vh' }}>
      <div className="by-result-wrap" style={{ paddingTop: '1rem' }}>
        <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <Link
            to="/"
            style={{
              fontSize: '0.86rem',
              fontWeight: 600,
              color: 'var(--teal)',
              textDecoration: 'none',
            }}
          >
            ← Back to Trip Planner
          </Link>
          {shareToken && trip && !trip.isOwner && (
            <span
              style={{
                fontSize: '0.74rem',
                fontWeight: 600,
                color: 'var(--mid)',
                background: 'white',
                border: '1px solid var(--border)',
                borderRadius: '999px',
                padding: '4px 12px',
              }}
            >
              Shared Trip View
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="by-result-card">
            <Loader isVisible mode="inline" message="Loading trip itinerary…" />
          </div>
        ) : error || !trip ? (
          <div className="by-result-card" style={{ padding: '2.5rem 2rem', textAlign: 'center' }}>
            <h1 className="font-display" style={{ fontSize: '1.7rem', color: 'var(--dark)', marginBottom: '0.5rem' }}>
              Trip Unavailable
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--muted)', maxWidth: '420px', margin: '0 auto 1.5rem', lineHeight: 1.6 }}>
              {error || 'The requested trip plan could not be found.'}
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="by-btn-outline" style={{ flex: 'none' }} onClick={loadData}>
                Try Again
              </button>
              <Link to="/" className="by-btn-primary" style={{ flex: 'none', textDecoration: 'none' }}>
                Plan a New Trip
              </Link>
            </div>
          </div>
        ) : (
          <div className="by-result-card fade-up">
            <TripSummary trip={trip} />
            <div className="by-result-body" style={{ paddingTop: 0 }}>
              <ExpenseBreakdown
                expenseBreakdown={trip.expenseBreakdown}
                totalBudget={trip.totalBudget}
                estimatedTotalCost={trip.estimatedTotalCost}
              />
              <ItineraryTimeline itinerary={trip.itinerary} />
              <TravelTips
                hotelRecommendations={trip.hotelRecommendations}
                foodRecommendations={trip.foodRecommendations}
                transportationSuggestions={trip.transportationSuggestions}
                hiddenGems={trip.hiddenGems}
                travelTips={trip.travelTips}
              />
              <TripActions
                trip={trip}
                onCreateShareLink={handleCreateShareLink}
                onPlanAnother={handlePlanAnother}
                isSharedView={Boolean(shareToken && !trip.isOwner)}
              />
            </div>
          </div>
        )}
      </div>

      {!shareToken && previousTrips.length > 0 && (
        <PreviousTrips
          trips={previousTrips}
          isLoading={false}
          activeTripId={tripId}
        />
      )}
    </div>
  );
}
