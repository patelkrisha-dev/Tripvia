
const mongoose = require("mongoose");

// Import models
const Poll = require("../models/Poll");
const Trip = require("../models/trip");
const TripMember = require("../models/TripMember");

// CHECK TRIP ACCESS
const checkTripAccess = async (tripId, userId) => {
  const trip = await Trip.findById(tripId);

  if (!trip) {
    return { trip: null, allowed: false };
  }

  // Trip creator has access
  if (trip.createdBy.toString() === userId) {
    return { trip, allowed: true };
  }

  // Check accepted membership
  const member = await TripMember.findOne({
    trip: tripId,
    user: userId,
    status: "accepted"
  });

  return {
    trip,
    allowed: !!member
  };
};

// CREATE POLL
const createPoll = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { question, options } = req.body;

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

    // Validate question and options
    if (
      !question ||
      typeof question !== "string" ||
      !Array.isArray(options) ||
      options.length < 2 ||
      options.some(option =>
        typeof option !== "string" || !option.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a question and at least two valid options."
      });
    }

    const cleanOptions = options.map(option => option.trim());

    if (new Set(cleanOptions.map(option => option.toLowerCase())).size !== cleanOptions.length) {
      return res.status(400).json({
        success: false,
        message: "Poll options must be unique."
      });
    }

    const poll = await Poll.create({
      trip: tripId,
      question: question.trim(),
      options: cleanOptions.map(option => ({
        text: option,
        votes: []
      })),
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: "Poll created successfully.",
      poll
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// VOTE ON POLL
const votePoll = async (req, res) => {
  try {
    const { pollId } = req.params;
    const { optionId } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(pollId) ||
      !mongoose.Types.ObjectId.isValid(optionId || "")
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid poll ID or option ID."
      });
    }

    const poll = await Poll.findById(pollId);

    if (!poll) {
      return res.status(404).json({
        success: false,
        message: "Poll not found."
      });
    }

    // Check trip access
    const access = await checkTripAccess(
      poll.trip.toString(),
      req.user.id
    );

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this trip."
      });
    }

    // Find selected option
    const option = poll.options.id(optionId);

    if (!option) {
      return res.status(404).json({
        success: false,
        message: "Option not found."
      });
    }

    // Check whether user has already voted
    const alreadyVoted = poll.options.some(option =>
      option.votes.some(vote =>
        vote.toString() === req.user.id
      )
    );

    if (alreadyVoted) {
      return res.status(400).json({
        success: false,
        message: "You have already voted."
      });
    }

    // Save vote
    option.votes.push(req.user.id);

    await poll.save();

    res.status(200).json({
      success: true,
      message: "Vote submitted successfully.",
      poll
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET POLL RESULTS
const getPollResults = async (req, res) => {
  try {
    const { pollId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(pollId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid poll ID."
      });
    }

    const poll = await Poll.findById(pollId);

    if (!poll) {
      return res.status(404).json({
        success: false,
        message: "Poll not found."
      });
    }

    // Check trip access
    const access = await checkTripAccess(
      poll.trip.toString(),
      req.user.id
    );

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this trip."
      });
    }

    // Calculate results without exposing voter details
    const results = poll.options.map(option => ({
      optionId: option._id,
      option: option.text,
      totalVotes: option.votes.length
    }));

    res.status(200).json({
      success: true,
      question: poll.question,
      results
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET ALL POLLS FOR A TRIP
const getTripPolls = async (req, res) => {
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

    const polls = await Poll.find({
      trip: tripId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: polls.length,
      polls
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
  createPoll,
  votePoll,
  getPollResults,
  getTripPolls
};
