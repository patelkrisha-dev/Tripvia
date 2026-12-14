
const mongoose = require("mongoose");

// Expense Schema
const expenseSchema = new mongoose.Schema({

  // Trip ID
  tripId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Trip",
    required: true
  },

  // Expense title
  title: {
    type: String,
    required: true
  },

  // Expense amount
  amount: {
    type: Number,
    required: true
  },

  // Expense category
  category: {
    type: String,
    required: true
  },

  // User who paid
  paidBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  // Expense date
  date: {
    type: Date,
    default: Date.now
  }

}, {
  timestamps: true
});

// Export Model
module.exports = mongoose.model("Expense", expenseSchema);
