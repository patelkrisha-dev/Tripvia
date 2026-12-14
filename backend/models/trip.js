// Import Mongoose
const mongoose = require("mongoose");

// Create Trip Schema
const tripSchema = new mongoose.Schema(
  {
    // Trip name
    tripName: {
      type: String,
      required: true
    },

    // Destination
    destination: {
      type: String,
      required: true
    },

    // Starting date
    startDate: {
      type: Date,
      required: true
    },

    // Ending date
    endDate: {
      type: Date,
      required: true
    },

    // Trip budget
    budget: {
      type: Number,
      required: true
    },

    // Trip description
    description: {
      type: String,
      default: ""
    },

    // User who created the trip
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Create Trip Model
const Trip = mongoose.model("Trip", tripSchema);

// Export Trip Model
module.exports = Trip;