
const express = require("express");

// Create Router
const router = express.Router();

// Import Authentication Middleware
const protect = require("../middleware/authMiddleware");

// Import Controller
const {
  createItineraryItem,
  getItineraryItems,
  deleteItineraryItem,
  checkScheduleConflicts,
  updateItineraryItem
} = require("../controllers/itineraryController");

// Create Itinerary Item
router.post("/:tripId/itinerary", protect, createItineraryItem);
// Get All Itinerary Items
router.get("/:tripId/itinerary", protect, getItineraryItems);

// Delete Itinerary Item
router.delete("/itinerary/:itemId", protect, deleteItineraryItem);

// Check Schedule Conflicts
router.post("/:tripId/itinerary/check-conflicts", protect, checkScheduleConflicts);
// Update Itinerary Item
router.put("/itinerary/:itemId", protect, updateItineraryItem);

// Export Router
module.exports = router;
