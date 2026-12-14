
const mongoose = require("mongoose");

// Import models
const ItineraryItem = require("../models/ItineraryItem");
const Trip = require("../models/trip");
const TripMember = require("../models/TripMember");

// CHECK WHETHER USER CAN ACCESS THE TRIP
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

  const isAdmin = ["owner", "admin"].includes(member.role);

  return {
    trip,
    allowed: true,
    admin: isAdmin
  };
};

// CREATE ITINERARY ITEM
const createItineraryItem = async (req, res) => {
  try {
    const { tripId } = req.params;
    const {
      title,
      description,
      location,
      dayIndex,
      startTime,
      endTime
    } = req.body;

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

    // Validate required fields and dates
    if (!title || dayIndex === undefined || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required itinerary details."
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (
      isNaN(start.getTime()) ||
      isNaN(end.getTime()) ||
      end <= start
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid activity times. End time must be after start time."
      });
    }

    const item = await ItineraryItem.create({
      tripId,
      title,
      description,
      location,
      dayIndex,
      startTime: start,
      endTime: end,
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: "Itinerary item created successfully.",
      item
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET ALL ITINERARY ITEMS
const getItineraryItems = async (req, res) => {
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

    const items = await ItineraryItem.find({
      tripId
    }).sort({ startTime: 1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE ITINERARY ITEM
const deleteItineraryItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid itinerary item ID."
      });
    }

    const item = await ItineraryItem.findById(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Itinerary item not found."
      });
    }

    // Check trip access
    const access = await checkTripAccess(
      item.tripId.toString(),
      req.user.id
    );

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this trip."
      });
    }

    // Only item creator, trip creator, or admin can delete
    const isItemCreator =
      item.createdBy.toString() === req.user.id;

    if (!isItemCreator && !access.admin) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this activity."
      });
    }

    await ItineraryItem.findByIdAndDelete(itemId);

    res.status(200).json({
      success: true,
      message: "Itinerary item deleted successfully."
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// CHECK SCHEDULE CONFLICTS
const checkScheduleConflicts = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { dayIndex, startTime, endTime } = req.body;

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

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (
      dayIndex === undefined ||
      isNaN(start.getTime()) ||
      isNaN(end.getTime()) ||
      end <= start
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid day and activity times."
      });
    }

    const conflicts = await ItineraryItem.find({
      tripId,
      dayIndex,
      startTime: { $lt: end },
      endTime: { $gt: start }
    });

    res.status(200).json({
      success: true,
      hasConflict: conflicts.length > 0,
      count: conflicts.length,
      conflictingItems: conflicts
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE ITINERARY ITEM
const updateItineraryItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid itinerary item ID."
      });
    }

    const item = await ItineraryItem.findById(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Itinerary item not found."
      });
    }

    // Check trip access
    const access = await checkTripAccess(
      item.tripId.toString(),
      req.user.id
    );

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this trip."
      });
    }

    // Only item creator, trip creator, or admin can update
    const isItemCreator =
      item.createdBy.toString() === req.user.id;

    if (!isItemCreator && !access.admin) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this activity."
      });
    }

    // Only allow these fields to be updated
    const allowedFields = [
      "title",
      "description",
      "location",
      "dayIndex",
      "startTime",
      "endTime"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        item[field] = req.body[field];
      }
    });

    // Validate activity dates
    if (
      isNaN(new Date(item.startTime).getTime()) ||
      isNaN(new Date(item.endTime).getTime()) ||
      new Date(item.endTime) <= new Date(item.startTime)
    ) {
      return res.status(400).json({
        success: false,
        message: "End time must be after start time."
      });
    }

    await item.save();

    res.status(200).json({
      success: true,
      message: "Itinerary item updated successfully.",
      item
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
  createItineraryItem,
  getItineraryItems,
  deleteItineraryItem,
  checkScheduleConflicts,
  updateItineraryItem
};
