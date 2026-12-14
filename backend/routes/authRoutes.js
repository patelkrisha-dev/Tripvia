// Import Express
const express = require("express");

// Create Router
const router = express.Router();

// Import authentication middleware
const protect = require("../middleware/authMiddleware");

// Import authentication functions
const {
  registerUser,
  loginUser,
  updateUserSettings
} = require("../controllers/authController");

// Registration API
router.post("/register", registerUser);

// Login API
router.post("/login", loginUser);

// Update User Settings API
router.put("/settings", protect, updateUserSettings);

// Export Router
module.exports = router;