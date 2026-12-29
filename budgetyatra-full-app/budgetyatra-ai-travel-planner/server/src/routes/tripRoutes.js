const express = require('express');
const router = express.Router();
const {
  generateTrip,
  getAllTrips,
  getTripById,
  enableTripShare
} = require('../controllers/tripController');

router.post('/generate', generateTrip);
router.get('/', getAllTrips);
router.get('/:id', getTripById);
router.post('/:id/share', enableTripShare);

module.exports = router;
