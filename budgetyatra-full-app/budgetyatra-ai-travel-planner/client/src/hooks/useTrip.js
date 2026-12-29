import { useState, useCallback, useEffect } from 'react';
import {
  generateTripApi,
  fetchAllTripsApi,
  enableTripShareApi,
  getReadableApiError,
} from '../api/tripApi';

export const useTrip = () => {
  const [currentTrip, setCurrentTrip] = useState(null);
  const [previousTrips, setPreviousTrips] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isListLoading, setIsListLoading] = useState(false);
  const [listError, setListError] = useState('');
  const [apiError, setApiError] = useState('');
  const [serverValidationErrors, setServerValidationErrors] = useState([]);

  const loadSavedTrips = useCallback(async () => {
    try {
      setIsListLoading(true);
      setListError('');
      const res = await fetchAllTripsApi();
      if (res?.success && Array.isArray(res.data)) {
        setPreviousTrips(res.data);
      }
    } catch (err) {
      setListError(getReadableApiError(err, 'Unable to load your saved trips.'));
    } finally {
      setIsListLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSavedTrips();
  }, [loadSavedTrips]);

  const generateTrip = useCallback(async (payload) => {
    try {
      setIsGenerating(true);
      setApiError('');
      setServerValidationErrors([]);

      const response = await generateTripApi(payload);
      if (response?.success && response.data) {
        setCurrentTrip(response.data);
        loadSavedTrips();
        return { success: true, data: response.data };
      }

      setApiError(response?.message || 'Unable to generate your trip plan. Please try again.');
      return { success: false };
    } catch (err) {
      const responseData = err.response?.data;
      if (Array.isArray(responseData?.errors) && responseData.errors.length > 0) {
        setServerValidationErrors(responseData.errors);
      } else {
        setApiError(getReadableApiError(err, 'Failed to generate your trip itinerary. Please try again.'));
      }
      return { success: false };
    } finally {
      setIsGenerating(false);
    }
  }, [loadSavedTrips]);

  const clearCurrentTrip = useCallback(() => {
    setCurrentTrip(null);
    setApiError('');
    setServerValidationErrors([]);
  }, []);

  const clearErrors = useCallback(() => {
    setApiError('');
    setServerValidationErrors([]);
  }, []);

  const createShareLink = useCallback(async (trip) => {
    if (!trip?._id) {
      throw new Error('This trip cannot be shared yet.');
    }

    if (trip.isShared && trip.shareToken) {
      const url = `${window.location.origin}/trips/${trip._id}?share=${trip.shareToken}`;
      return url;
    }

    const res = await enableTripShareApi(trip._id);
    if (res?.success && res.data?.shareToken) {
      const shareToken = res.data.shareToken;
      setCurrentTrip((prev) =>
        prev && prev._id === trip._id
          ? { ...prev, isShared: true, shareToken }
          : prev
      );
      setPreviousTrips((prev) =>
        prev.map((t) => (t._id === trip._id ? { ...t, isShared: true, shareToken } : t))
      );
      return `${window.location.origin}/trips/${trip._id}?share=${shareToken}`;
    }

    throw new Error(res?.message || 'Could not generate a share link for this trip.');
  }, []);

  return {
    currentTrip,
    setCurrentTrip,
    previousTrips,
    isGenerating,
    isListLoading,
    listError,
    apiError,
    serverValidationErrors,
    loadSavedTrips,
    generateTrip,
    clearCurrentTrip,
    clearErrors,
    createShareLink,
  };
};
