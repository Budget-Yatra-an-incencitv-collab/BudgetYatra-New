const VALID_ACCOMMODATION = ['Budget', 'Mid-range', 'Premium'];
const VALID_TRAVEL_TYPES = ['Solo', 'Couple', 'Family', 'Friends Group'];
const VALID_INTERESTS = [
  'Food',
  'Culture',
  'Shopping',
  'Nature',
  'Adventure',
  'Nightlife',
  'Relaxation',
  'Photography'
];

const validateTripInput = (data = {}) => {
  const errors = [];

  const destination = data.destination ? String(data.destination).trim() : '';
  const days = Number(data.days);
  const travellers = Number(data.travellers);
  const totalBudget = Number(data.totalBudget);
  const accommodation = data.accommodation ? String(data.accommodation).trim() : '';
  const rawTravelType = data.travelType !== undefined && data.travelType !== null
    ? String(data.travelType).trim()
    : '';
  const travelType = rawTravelType || 'Solo';
  const rawInterests = Array.isArray(data.interests) ? data.interests : [];

  const destinationRegex = /^[a-zA-Z\s,.'-]{2,60}$/;
  const hasVowel = /[aeiouyAEIOUY]/.test(destination);
  const isKeyboardMash = /(.)\1{3,}|^(dfgh|asdf|qwert|zxcv|fghj|ghjk|hjkl|yuiop|xcvb|cvbn|vbnm)/i.test(destination);

  if (
    !destination ||
    destination.length < 2 ||
    destination.length > 60 ||
    !destinationRegex.test(destination) ||
    !hasVowel ||
    isKeyboardMash
  ) {
    errors.push('Please enter a valid travel destination (e.g. Jaipur, Goa, Manali, Kerala).');
  }

  if (!Number.isFinite(days) || !Number.isInteger(days) || days < 1 || days > 30) {
    errors.push('Number of days must be a whole number between 1 and 30.');
  }

  if (!Number.isFinite(travellers) || !Number.isInteger(travellers) || travellers < 1 || travellers > 50) {
    errors.push('Number of travellers must be a whole number between 1 and 50.');
  }

  if (!Number.isFinite(totalBudget) || totalBudget < 500) {
    errors.push('Total budget must be at least ₹500.');
  }

  if (!accommodation || !VALID_ACCOMMODATION.includes(accommodation)) {
    errors.push('Accommodation must be Budget, Mid-range, or Premium.');
  }

  if (!VALID_TRAVEL_TYPES.includes(travelType)) {
    errors.push('Travel type must be Solo, Couple, Family, or Friends Group.');
  }

  const interests = [...new Set(
    rawInterests
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter((item) => VALID_INTERESTS.includes(item))
  )];

  if (interests.length === 0) {
    errors.push('Select at least one valid travel interest.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: {
      destination,
      days,
      travellers,
      totalBudget: Math.round(totalBudget),
      travelType,
      accommodation,
      interests
    }
  };
};

validateTripInput.VALID_ACCOMMODATION = VALID_ACCOMMODATION;
validateTripInput.VALID_TRAVEL_TYPES = VALID_TRAVEL_TYPES;
validateTripInput.VALID_INTERESTS = VALID_INTERESTS;

module.exports = validateTripInput;
