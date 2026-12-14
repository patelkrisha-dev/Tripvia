
const express = require("express");

// Create Router
const router = express.Router();

// Import Authentication Middleware
const protect = require("../middleware/authMiddleware");

// Import Expense Controller
const {
  addExpense,
  getExpenses,
  updateExpense,
  deleteExpense
} = require("../controllers/expenseController");

// Add Expense
router.post("/:tripId/expenses", protect, addExpense);
// Get All Expenses
router.get("/:tripId/expenses", protect, getExpenses);
// Update Expense
router.put("/:tripId/expenses/:expenseId", protect, updateExpense);
//Delte Expenses
router.delete("/:tripId/expenses/:expenseId", protect, deleteExpense);

// Export Router
module.exports = router;
