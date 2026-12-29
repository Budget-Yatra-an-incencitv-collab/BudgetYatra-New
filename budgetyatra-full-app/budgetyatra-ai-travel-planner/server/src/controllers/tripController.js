const crypto = require('crypto');
const mongoose = require('mongoose');
const Trip = require('../models/Trip');
const validateTripInput = require('../utils/validateTripInput');
const { generateItineraryWithGroq } = require('../services/aiService');

const SESSION_ID_REGEX = /^[a-zA-Z0-9_-]{8,128}$/;

const getSessionId = (req) => {
  const headerVal = req.headers['x-session-id'];
  if (!headerVal || typeof headerVal !== 'string') return null;
  const trimmed = headerVal.trim();
  return SESSION_ID_REGEX.test(trimmed) ? trimmed : null;
};

const toNonNegativeInt = (val) => {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num);
};

const toSafeString = (val, fallback = '') => {
  if (typeof val === 'string') return val.trim();
  if (val === undefined || val === null) return fallback;
  return String(val).trim();
};

const normalizeHotels = (items) => {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      if (typeof item === 'string') {
        const name = item.trim();
        return name ? { name, area: '', estimatedPricePerNight: '', category: '' } : null;
      }
      if (item && typeof item === 'object') {
        const name = toSafeString(item.name);
        if (!name) return null;
        return {
          name,
          area: toSafeString(item.area),
          estimatedPricePerNight: toSafeString(item.estimatedPricePerNight || item.priceRange),
          category: toSafeString(item.category || item.type)
        };
      }
      return null;
    })
    .filter(Boolean)
    .slice(0, 6);
};

const normalizeFood = (items) => {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      if (typeof item === 'string') {
        const name = item.trim();
        return name ? { name, specialty: '', estimatedCost: '' } : null;
      }
      if (item && typeof item === 'object') {
        const name = toSafeString(item.name);
        if (!name) return null;
        return {
          name,
          specialty: toSafeString(item.specialty || item.dish),
          estimatedCost: toSafeString(item.estimatedCost || item.priceRange)
        };
      }
      return null;
    })
    .filter(Boolean)
    .slice(0, 8);
};

const normalizeStringList = (items, limit = 10) => {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => toSafeString(item))
    .filter(Boolean)
    .slice(0, limit);
};

const normalizeItinerary = (items) => {
  return items.map((item, idx) => ({
    day: toNonNegativeInt(item?.day) || idx + 1,
    title: toSafeString(item?.title, `Day ${idx + 1} Exploration`),
    morning: toSafeString(item?.morning, 'Explore key local landmarks at your own pace.'),
    afternoon: toSafeString(item?.afternoon, 'Enjoy local cuisine and nearby attractions.'),
    evening: toSafeString(item?.evening, 'Relax at a scenic viewpoint or local market.'),
    foodSuggestion: toSafeString(item?.foodSuggestion, 'Try a popular local eatery.'),
    estimatedCost: toNonNegativeInt(item?.estimatedCost)
  }));
};

const stripInternalFields = (tripDoc, isOwner = false) => {
  const obj = tripDoc.toObject ? tripDoc.toObject() : { ...tripDoc };
  delete obj.ownerSessionId;
  return {
    ...obj,
    isOwner
  };
};

exports.generateTrip = async (req, res, next) => {
  try {
    const { isValid, errors, sanitized } = validateTripInput(req.body);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    const sessionId = getSessionId(req);
    const aiResponse = await generateItineraryWithGroq(sanitized);

    if (aiResponse && aiResponse.isInvalidDestination) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: [
          `"${sanitized.destination}" is not a recognized travel destination. Please enter a real city, state, or place.`
        ]
      });
    }

    if (
      !aiResponse ||
      !Array.isArray(aiResponse.itinerary) ||
      aiResponse.itinerary.length !== sanitized.days ||
      !aiResponse.expenseBreakdown ||
      typeof aiResponse.expenseBreakdown !== 'object'
    ) {
      return res.status(502).json({
        success: false,
        message: 'Itinerary generation returned invalid or incomplete data structure.'
      });
    }

    const breakdown = aiResponse.expenseBreakdown;
    const stay = toNonNegativeInt(breakdown.stay);
    const food = toNonNegativeInt(breakdown.food);
    const transport = toNonNegativeInt(breakdown.transport);
    const activities = toNonNegativeInt(breakdown.activities);
    const miscellaneous = toNonNegativeInt(breakdown.miscellaneous);

    const estimatedTotalCost = stay + food + transport + activities + miscellaneous;

    const budget = sanitized.totalBudget;
    let budgetStatus = 'within_budget';
    if (estimatedTotalCost > budget) {
      budgetStatus = 'over_budget';
    } else if (estimatedTotalCost >= budget * 0.9) {
      budgetStatus = 'near_budget';
    }

    const newTrip = new Trip({
      destination: sanitized.destination,
      days: sanitized.days,
      travellers: sanitized.travellers,
      totalBudget: sanitized.totalBudget,
      travelType: sanitized.travelType,
      accommodation: sanitized.accommodation,
      interests: sanitized.interests,
      tripTitle: toSafeString(aiResponse.tripTitle, `${sanitized.days}-Day ${sanitized.travelType} Trip to ${sanitized.destination}`),
      summary: toSafeString(aiResponse.summary, `A ${sanitized.days}-day ${sanitized.accommodation.toLowerCase()} ${sanitized.travelType.toLowerCase()} trip to ${sanitized.destination}.`),
      itinerary: normalizeItinerary(aiResponse.itinerary),
      expenseBreakdown: { stay, food, transport, activities, miscellaneous },
      estimatedTotalCost,
      budgetStatus,
      hotelRecommendations: normalizeHotels(aiResponse.hotelRecommendations),
      foodRecommendations: normalizeFood(aiResponse.foodRecommendations),
      transportationSuggestions: normalizeStringList(aiResponse.transportationSuggestions, 6),
      hiddenGems: normalizeStringList(aiResponse.hiddenGems, 6),
      travelTips: normalizeStringList(aiResponse.travelTips, 8),
      ownerSessionId: sessionId,
      isShared: false
    });

    const savedTrip = await newTrip.save();

    res.status(201).json({
      success: true,
      data: stripInternalFields(savedTrip, Boolean(sessionId))
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllTrips = async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);

    if (!sessionId) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: []
      });
    }

    const trips = await Trip.find({ ownerSessionId: sessionId })
      .select('destination days travellers travelType accommodation totalBudget tripTitle budgetStatus createdAt estimatedTotalCost isShared shareToken')
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: trips.length,
      data: trips
    });
  } catch (error) {
    next(error);
  }
};

exports.getTripById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const shareTokenParam = typeof req.query.share === 'string' ? req.query.share.trim() : '';
    const sessionId = getSessionId(req);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Trip ID format'
      });
    }

    const trip = await Trip.findById(id).select('+ownerSessionId');
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip plan not found'
      });
    }

    const isOwner = Boolean(sessionId && trip.ownerSessionId && trip.ownerSessionId === sessionId);
    const hasValidShareToken = Boolean(
      trip.isShared &&
      trip.shareToken &&
      shareTokenParam &&
      shareTokenParam.length === trip.shareToken.length &&
      crypto.timingSafeEqual(Buffer.from(shareTokenParam), Buffer.from(trip.shareToken))
    );

    if (!isOwner && !hasValidShareToken) {
      return res.status(403).json({
        success: false,
        message: 'This trip is private. Open it from the browser where it was created or use a valid share link.'
      });
    }

    res.status(200).json({
      success: true,
      data: stripInternalFields(trip, isOwner)
    });
  } catch (error) {
    next(error);
  }
};

exports.enableTripShare = async (req, res, next) => {
  try {
    const { id } = req.params;
    const sessionId = getSessionId(req);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Trip ID format'
      });
    }

    if (!sessionId) {
      return res.status(403).json({
        success: false,
        message: 'Only the trip creator session can enable sharing for this trip.'
      });
    }

    const trip = await Trip.findById(id).select('+ownerSessionId');
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip plan not found'
      });
    }

    if (!trip.ownerSessionId || trip.ownerSessionId !== sessionId) {
      return res.status(403).json({
        success: false,
        message: 'Only the trip creator session can enable sharing for this trip.'
      });
    }

    if (!trip.shareToken) {
      trip.shareToken = crypto.randomBytes(16).toString('hex');
    }
    trip.isShared = true;
    await trip.save();

    res.status(200).json({
      success: true,
      data: {
        _id: trip._id,
        isShared: trip.isShared,
        shareToken: trip.shareToken,
        sharePath: `/trips/${trip._id}?share=${trip.shareToken}`
      }
    });
  } catch (error) {
    next(error);
  }
};
