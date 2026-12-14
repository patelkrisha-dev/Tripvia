// Import express
const express = require("express");

// Create router
const router = express.Router();

// Import authentication middleware
const protect = require("../middleware/authMiddleware");

// Import poll controller
const {
  createPoll,
  votePoll,
  getPollResults,
  getTripPolls
} = require("../controllers/pollController");

// Create Poll
router.post("/:tripId/polls", protect, createPoll);

// Vote on Poll
router.post("/polls/:pollId/vote", protect, votePoll);

// Get All Polls for a Trip
router.get("/:tripId/polls", protect, getTripPolls);

// Get Poll Results
router.get("/polls/:pollId/results", protect, getPollResults);

// Export router
module.exports = router;