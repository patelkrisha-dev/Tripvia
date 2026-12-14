
const express = require("express");

const router = express.Router();

// Import authentication middleware
const protect = require("../middleware/authMiddleware");

// Import chat controller
const {
  sendMessage,
  getMessages,
  deleteMessage
} = require("../controllers/ChatController");

// Send chat message
router.post("/:tripId/chat", protect, sendMessage);

// Get trip messages
router.get("/:tripId/chat", protect, getMessages);

// Delete chat message
router.delete("/chat/:messageId", protect, deleteMessage);

module.exports = router;
