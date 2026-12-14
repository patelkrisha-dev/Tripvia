
const mongoose = require("mongoose");

// Create Chat Message Schema
const chatMessageSchema = new mongoose.Schema({

  // Trip ID
  tripId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Trip",
    required: true
  },

  // User who sent the message
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  // Message content
  message: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 2000
  }

}, {
  timestamps: true
});

// Export Chat Message Model
module.exports = mongoose.model("ChatMessage", chatMessageSchema);
