
// Import Mongoose
const mongoose = require("mongoose");

// Create Itinerary Item Schema
const itineraryItemSchema = new mongoose.Schema({

  // Trip ID
  tripId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Trip",
    required: true
  },

  // Activity title
  title: {
    type: String,
    required: true
  },

  // Activity description
  description: {
    type: String,
    default: ""
  },

  // Activity location
  location: {
    type: String,
    default: ""
  },

  // Trip day number (0 = first day)
  dayIndex: {
    type: Number,
    required: true,
    min: 0
  },

  // Activity start time
  startTime: {
    type: Date,
    required: true
  },

  // Activity end time
  endTime: {
    type: Date,
    required: true
  },

  // Activity status
  lifecycleStage: {
    type: String,
    enum: ["Drafting", "Voting", "Locked"],
    default: "Drafting"
  },

  // User who created the activity
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  // User who pinned the activity
  pinnedByUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },

  // Version number
  positionVersion: {
    type: Number,
    default: 0
  },

  // Activity votes
  votes: [
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },

      vote: {
        type: String,
        enum: ["yes", "no"]
      }
    }
  ]

}, {
  timestamps: true
});

// Export Model
module.exports = mongoose.model("ItineraryItem", itineraryItemSchema);
