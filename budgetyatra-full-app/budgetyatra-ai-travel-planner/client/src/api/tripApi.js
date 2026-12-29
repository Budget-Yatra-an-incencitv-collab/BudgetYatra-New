import axios from 'axios';
import { getOrCreateSessionId } from '../utils/session';

const getBaseUrl = () => {
  const rawUrl =
    import.meta.env.VITE_API_BASE_URL ||
    import.meta.env.VITE_API_BASE_URI ||
    'http://localhost:5000/api';

  let cleanUrl = rawUrl.trim().replace(/\/+$/, '');
  if (!cleanUrl.endsWith('/api')) {
    cleanUrl += '/api';
  }
  return cleanUrl;
};

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const sessionId = getOrCreateSessionId();
  if (sessionId) {
    config.headers['X-Session-Id'] = sessionId;
  }
  return config;
});

export const getReadableApiError = (err, fallback = 'Something went wrong. Please try again.') => {
  if (!err) return fallback;

  if (err.code === 'ECONNABORTED' || /timeout/i.test(err.message || '')) {
    return 'The request timed out while waiting for the AI planner. Please try again.';
  }

  if (!err.response) {
    return 'Unable to reach the BudgetYatra server. Please check your internet connection or ensure the backend is running.';
  }

  const { status, data } = err.response;

  if (data?.message) {
    return data.message;
  }

  if (status === 429) {
    return 'Too many requests right now. Please wait a moment and try again.';
  }
  if (status === 503) {
    return 'The service or database is temporarily unavailable. Please try again shortly.';
  }
  if (status === 504) {
    return 'AI itinerary generation took too long. Please try again.';
  }
  if (status >= 500) {
    return 'A server error occurred while processing your request. Please try again.';
  }

  return fallback;
};

export const checkHealthApi = async () => {
  const response = await api.get('/health', { timeout: 10000 });
  return response.data;
};

export const generateTripApi = async (formData) => {
  const response = await api.post('/trips/generate', formData);
  return response.data;
};

export const fetchAllTripsApi = async () => {
  const response = await api.get('/trips');
  return response.data;
};

export const fetchTripByIdApi = async (id, shareToken = '') => {
  const config = shareToken ? { params: { share: shareToken } } : undefined;
  const response = await api.get(`/trips/${id}`, config);
  return response.data;
};

export const enableTripShareApi = async (id) => {
  const response = await api.post(`/trips/${id}/share`);
  return response.data;
};
