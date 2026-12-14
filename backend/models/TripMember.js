// Import mongoose
const mongoose = require("mongoose");

// Create Trip Member Schema
const tripMemberSchema = new mongoose.Schema(
  {
    // Trip reference
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true
    },

    // User reference
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Member role
    role: {
      type: String,
      enum: ["owner", "admin", "member"],
      default: "member"
    },

    // Member status
    status: {
      type: String,
      enum: ["pending", "accepted"],
      default: "accepted"
    }
  },
  {
    timestamps: true
  }
);

// Export model
module.exports = mongoose.model("TripMember", tripMemberSchema);