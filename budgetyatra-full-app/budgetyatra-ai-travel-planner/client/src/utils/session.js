const SESSION_KEY = 'budgetyatra_session_id';

const generateId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `by_${crypto.randomUUID().replace(/-/g, '')}`;
  }
  const randomPart = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  return `by_${Date.now().toString(36)}_${randomPart.slice(0, 20)}`;
};

export const getOrCreateSessionId = () => {
  try {
    let existing = window.localStorage.getItem(SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,128}$/.test(existing)) {
      return existing;
    }
    const created = generateId();
    window.localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return null;
  }
};
