export const TRAVEL_TYPE_OPTIONS = [
  'Solo',
  'Couple',
  'Family',
  'Friends Group',
];

export const BUDGET_CATEGORY_OPTIONS = [
  { label: 'Budget', display: 'Budget ₹', icon: '💚', backendValue: 'Budget' },
  { label: 'Mid-Range', display: 'Mid-Range ₹₹', icon: '🧡', backendValue: 'Mid-range' },
  { label: 'Luxury', display: 'Luxury ₹₹₹', icon: '💛', backendValue: 'Premium' },
];

export const INTEREST_OPTIONS = [
  'Food',
  'Culture',
  'Shopping',
  'Nature',
  'Adventure',
  'Nightlife',
  'Relaxation',
  'Photography',
];

export const VALID_BACKEND_ACCOMMODATION = ['Budget', 'Mid-range', 'Premium'];

export const mapBudgetCategoryToBackend = (category) => {
  const match = BUDGET_CATEGORY_OPTIONS.find(
    (opt) => opt.label === category || opt.backendValue === category
  );
  return match ? match.backendValue : 'Budget';
};

export const mapBackendAccommodationToLabel = (backendValue) => {
  const match = BUDGET_CATEGORY_OPTIONS.find(
    (opt) => opt.backendValue === backendValue
  );
  return match ? match.label : backendValue;
};

export const validateTripForm = (values) => {
  const fieldErrors = {};
  const destination = (values.destination || '').trim();
  const totalBudget = Number(values.totalBudget);
  const days = Number(values.days);
  const travellers = Number(values.travellers);
  const travelType = (values.travelType || '').trim();
  const accommodation = mapBudgetCategoryToBackend(values.accommodation);
  const interests = Array.isArray(values.interests) ? values.interests : [];

  const destinationRegex = /^[a-zA-Z\s,.'-]{2,60}$/;
  const hasVowel = /[aeiouyAEIOUY]/.test(destination);
  const isKeyboardMash =
    /(.)\1{3,}|^(dfgh|asdf|qwert|zxcv|fghj|ghjk|hjkl|yuiop|xcvb|cvbn|vbnm)/i.test(destination);

  if (!destination) {
    fieldErrors.destination = 'Please enter a travel destination (e.g. Goa, Manali, Kerala).';
  } else if (
    destination.length < 2 ||
    destination.length > 60 ||
    !destinationRegex.test(destination) ||
    !hasVowel ||
    isKeyboardMash
  ) {
    fieldErrors.destination = 'Please enter a valid travel destination name.';
  }

  if (values.totalBudget === '' || !Number.isFinite(totalBudget)) {
    fieldErrors.totalBudget = 'Please enter your total trip budget.';
  } else if (totalBudget < 500) {
    fieldErrors.totalBudget = 'Total budget must be at least ₹500.';
  }

  if (values.days === '' || !Number.isFinite(days)) {
    fieldErrors.days = 'Please enter number of days.';
  } else if (!Number.isInteger(days) || days < 1 || days > 30) {
    fieldErrors.days = 'Number of days must be a whole number between 1 and 30.';
  }

  if (values.travellers === '' || !Number.isFinite(travellers)) {
    fieldErrors.travellers = 'Please enter number of travelers.';
  } else if (!Number.isInteger(travellers) || travellers < 1 || travellers > 50) {
    fieldErrors.travellers = 'Number of travelers must be a whole number between 1 and 50.';
  }

  if (!TRAVEL_TYPE_OPTIONS.includes(travelType)) {
    fieldErrors.travelType = 'Please select a valid travel type.';
  }

  if (!VALID_BACKEND_ACCOMMODATION.includes(accommodation)) {
    fieldErrors.accommodation = 'Please select a valid budget category.';
  }

  const validSelectedInterests = interests.filter((item) => INTEREST_OPTIONS.includes(item));
  if (validSelectedInterests.length === 0) {
    fieldErrors.interests = 'Please select at least one travel interest.';
  }

  const errorList = Object.values(fieldErrors);

  return {
    isValid: errorList.length === 0,
    fieldErrors,
    errors: errorList,
    payload: {
      destination,
      totalBudget: Math.round(totalBudget),
      days,
      travellers,
      travelType,
      accommodation,
      interests: [...new Set(validSelectedInterests)],
    },
  };
};
