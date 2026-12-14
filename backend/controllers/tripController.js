
const mongoose = require("mongoose");

// Import models
const Trip = require("../models/trip");
const TripMember = require("../models/TripMember");


// CREATE NEW TRIP
const createTrip = async (req, res) => {

  try {

    const {
      tripName,
      destination,
      startDate,
      endDate,
      budget,
      description
    } = req.body;

    // Create trip
    const newTrip = new Trip({
      tripName,
      destination,
      startDate,
      endDate,
      budget,
      description,
      createdBy: req.user.id
    });

    const savedTrip = await newTrip.save();

    res.status(201).json({
      success: true,
      message: "Trip created successfully!",
      trip: savedTrip
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};


// GET ALL USER TRIPS
const getTrips = async (req, res) => {

  try {

    // Find accepted memberships
    const memberships = await TripMember.find({
      user: req.user.id,
      status: "accepted"
    }).select("trip");

    // Extract trip IDs
    const memberTripIds = memberships.map(
      (membership) => membership.trip
    );

    // Find trips created by user OR shared with user
    const trips = await Trip.find({
      $or: [
        { createdBy: req.user.id },
        { _id: { $in: memberTripIds } }
      ]
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: trips.length,
      trips
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};


// GET SINGLE TRIP
const getSingleTrip = async (req, res) => {

  try {

    const tripId = req.params.id;

    // Validate trip ID
    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID."
      });
    }

    // Find trip
    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found."
      });
    }

    // Check creator
    const isCreator =
      trip.createdBy.toString() === req.user.id;

    // Check accepted membership
    const membership = await TripMember.findOne({
      trip: tripId,
      user: req.user.id,
      status: "accepted"
    });

    if (!isCreator && !membership) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this trip."
      });
    }

    res.status(200).json({
      success: true,
      trip
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};


// UPDATE TRIP
const updateTrip = async (req, res) => {

  try {

    const tripId = req.params.id;

    // Validate trip ID
    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID."
      });
    }

    // Only creator can update trip details
    const trip = await Trip.findOne({
      _id: tripId,
      createdBy: req.user.id
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found or you are not the creator."
      });
    }

    // Allow only these fields to be updated
    const allowedFields = [
      "tripName",
      "destination",
      "startDate",
      "endDate",
      "budget",
      "description"
    ];

    allowedFields.forEach((field) => {

      if (req.body[field] !== undefined) {
        trip[field] = req.body[field];
      }

    });

    // Save updated trip
    const updatedTrip = await trip.save();

    res.status(200).json({
      success: true,
      message: "Trip updated successfully!",
      trip: updatedTrip
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};


// DELETE TRIP
const deleteTrip = async (req, res) => {

  try {

    const tripId = req.params.id;

    // Validate trip ID
    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID."
      });
    }

    // Only creator can delete trip
    const deletedTrip = await Trip.findOneAndDelete({
      _id: tripId,
      createdBy: req.user.id
    });

    if (!deletedTrip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found or you are not the creator."
      });
    }

    // Delete trip membership records
    await TripMember.deleteMany({
      trip: tripId
    });

    res.status(200).json({
      success: true,
      message: "Trip deleted successfully!"
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};


// EXPORT FUNCTIONS
module.exports = {
  createTrip,
  getTrips,
  getSingleTrip,
  updateTrip,
  deleteTrip
};
