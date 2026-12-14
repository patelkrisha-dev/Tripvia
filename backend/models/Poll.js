// Import mongoose
const mongoose = require("mongoose");

// Create Poll Schema
const pollSchema = new mongoose.Schema(
  {
    // Trip reference
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true
    },

    // Poll question
    question: {
      type: String,
      required: true
    },

    // Poll options
    options: [
      {
        text: {
          type: String,
          required: true
        },
        votes: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
          }
        ]
      }
    ],

    // Poll creator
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

// Export model
module.exports = mongoose.model("Poll", pollSchema);