
const mongoose = require("mongoose");

// Import models
const Expense = require("../models/Expense");
const Trip = require("../models/trip");
const TripMember = require("../models/TripMember");

// CHECK TRIP ACCESS
const checkTripAccess = async (tripId, userId) => {
  const trip = await Trip.findById(tripId);

  if (!trip) {
    return { trip: null, allowed: false, admin: false };
  }

  // Trip creator has full access
  if (trip.createdBy.toString() === userId) {
    return { trip, allowed: true, admin: true };
  }

  // Check accepted membership
  const member = await TripMember.findOne({
    trip: tripId,
    user: userId,
    status: "accepted"
  });

  if (!member) {
    return { trip, allowed: false, admin: false };
  }

  return {
    trip,
    allowed: true,
    admin: ["owner", "admin"].includes(member.role)
  };
};

// ADD EXPENSE
const addExpense = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { title, amount, category, date } = req.body;

    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID."
      });
    }

    // Check trip access
    const access = await checkTripAccess(tripId, req.user.id);

    if (!access.trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found."
      });
    }

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this trip."
      });
    }

    // Validate expense details
    if (
      !title ||
      !category ||
      amount === undefined ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid title, category, and amount greater than zero."
      });
    }

    const expense = await Expense.create({
      tripId,
      title,
      amount: Number(amount),
      category,
      paidBy: req.user.id,
      date: date || Date.now()
    });

    res.status(201).json({
      success: true,
      message: "Expense added successfully.",
      expense
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET ALL EXPENSES
const getExpenses = async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID."
      });
    }

    // Check trip access
    const access = await checkTripAccess(tripId, req.user.id);

    if (!access.trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found."
      });
    }

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this trip."
      });
    }

    const expenses = await Expense.find({
      tripId
    }).populate("paidBy", "name email");

    const totalAmount = expenses.reduce(
      (total, expense) => total + expense.amount,
      0
    );

    res.status(200).json({
      success: true,
      count: expenses.length,
      totalAmount,
      expenses
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE EXPENSE
const updateExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(expenseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID."
      });
    }

    const expense = await Expense.findById(expenseId);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found."
      });
    }

    // Check trip access
    const access = await checkTripAccess(
      expense.tripId.toString(),
      req.user.id
    );

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this trip."
      });
    }

    // Only payer, trip creator, or admin can update
    const isPayer = expense.paidBy.toString() === req.user.id;

    if (!isPayer && !access.admin) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this expense."
      });
    }

    // Only allow safe fields
    const allowedFields = ["title", "amount", "category", "date"];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        expense[field] = req.body[field];
      }
    });

    if (
      !expense.title ||
      !expense.category ||
      !Number.isFinite(expense.amount) ||
      expense.amount <= 0 ||
      isNaN(new Date(expense.date).getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid expense details."
      });
    }

    await expense.save();

    res.status(200).json({
      success: true,
      message: "Expense updated successfully.",
      expense
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE EXPENSE
const deleteExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(expenseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID."
      });
    }

    const expense = await Expense.findById(expenseId);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found."
      });
    }

    // Check trip access
    const access = await checkTripAccess(
      expense.tripId.toString(),
      req.user.id
    );

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this trip."
      });
    }

    // Only payer, trip creator, or admin can delete
    const isPayer = expense.paidBy.toString() === req.user.id;

    if (!isPayer && !access.admin) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this expense."
      });
    }

    await Expense.findByIdAndDelete(expenseId);

    res.status(200).json({
      success: true,
      message: "Expense deleted successfully."
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// EXPORT CONTROLLERS
module.exports = {
  addExpense,
  getExpenses,
  updateExpense,
  deleteExpense
};
