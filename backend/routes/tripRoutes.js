// Import Express
const express = require("express");

// Create router
const router = express.Router();

// Import Trip Controller
const {
  createTrip,
  getTrips,
  getSingleTrip,
  updateTrip,
  deleteTrip
} = require("../controllers/tripController");

// Import Authentication Middleware
const protect = require("../middleware/authMiddleware");

// Get all trips (Protected)
router.get("/", protect, getTrips);

// Get Single Trip (Protected)
router.get("/:id", protect, getSingleTrip);

// Create new trip (Protected)
router.post("/", protect, createTrip);
// Update Trip (Protected)
router.put("/:id", protect, updateTrip);
// Delete Trip (Protected)
router.delete("/:id", protect, deleteTrip);


// Export router
module.exports = router;