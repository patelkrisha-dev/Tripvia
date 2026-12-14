
// Import Express
const express = require("express");

// Create Router
const router = express.Router();

// Import Authentication Middleware
const protect = require("../middleware/authMiddleware");

// Import AI Controller
const {
  generateTripPlan
} = require("../controllers/aiController");

// Generate AI Travel Plan
router.post("/generate-plan", protect, generateTripPlan);

// Export Router
module.exports = router;
