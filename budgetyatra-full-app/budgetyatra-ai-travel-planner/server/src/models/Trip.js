const mongoose = require('mongoose');

const itineraryDaySchema = new mongoose.Schema({
  day: { type: Number, required: true },
  title: { type: String, required: true },
  morning: { type: String, required: true },
  afternoon: { type: String, required: true },
  evening: { type: String, required: true },
  foodSuggestion: { type: String, required: true },
  estimatedCost: { type: Number, required: true, min: 0 }
}, { _id: false });

const expenseBreakdownSchema = new mongoose.Schema({
  stay: { type: Number, required: true, default: 0, min: 0 },
  food: { type: Number, required: true, default: 0, min: 0 },
  transport: { type: Number, required: true, default: 0, min: 0 },
  activities: { type: Number, required: true, default: 0, min: 0 },
  miscellaneous: { type: Number, required: true, default: 0, min: 0 }
}, { _id: false });

const hotelRecommendationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  area: { type: String, default: '', trim: true },
  estimatedPricePerNight: { type: String, default: '', trim: true },
  category: { type: String, default: '', trim: true }
}, { _id: false });

const foodRecommendationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  specialty: { type: String, default: '', trim: true },
  estimatedCost: { type: String, default: '', trim: true }
}, { _id: false });

const tripSchema = new mongoose.Schema({
  destination: { type: String, required: true, trim: true },
  days: { type: Number, required: true, min: 1, max: 30 },
  travellers: { type: Number, required: true, min: 1, max: 50 },
  totalBudget: { type: Number, required: true, min: 500 },
  travelType: {
    type: String,
    enum: ['Solo', 'Couple', 'Family', 'Friends Group'],
    default: 'Solo'
  },
  accommodation: {
    type: String,
    required: true,
    enum: ['Budget', 'Mid-range', 'Premium']
  },
  interests: [{ type: String, required: true }],
  tripTitle: { type: String, required: true },
  summary: { type: String, required: true },
  itinerary: [itineraryDaySchema],
  expenseBreakdown: expenseBreakdownSchema,
  estimatedTotalCost: { type: Number, required: true, min: 0 },
  budgetStatus: {
    type: String,
    required: true,
    enum: ['within_budget', 'near_budget', 'over_budget']
  },
  hotelRecommendations: { type: [hotelRecommendationSchema], default: [] },
  foodRecommendations: { type: [foodRecommendationSchema], default: [] },
  transportationSuggestions: { type: [String], default: [] },
  hiddenGems: { type: [String], default: [] },
  travelTips: { type: [String], default: [] },
  ownerSessionId: { type: String, default: null, index: true, select: false },
  isShared: { type: Boolean, default: false },
  shareToken: { type: String, unique: true, sparse: true, index: true }
}, {
  timestamps: true
});

module.exports = mongoose.model('Trip', tripSchema);
