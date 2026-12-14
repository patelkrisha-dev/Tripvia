
const mongoose = require("mongoose");

// Import models
const ChatMessage = require("../models/ChatMessage");
const Trip = require("../models/trip");
const TripMember = require("../models/TripMember");

// CHECK WHETHER USER CAN ACCESS THE TRIP
const checkTripAccess = async (tripId, userId) => {

  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    return { allowed: false, trip: null, member: null };
  }

  const trip = await Trip.findById(tripId);

  if (!trip) {
    return { allowed: false, trip: null, member: null };
  }

  // Trip creator always has access
  if (trip.createdBy.toString() === userId.toString()) {
    return { allowed: true, trip, member: null };
  }

  // Check accepted membership
  const member = await TripMember.findOne({
    trip: tripId,
    user: userId,
    status: "accepted"
  });

  return {
    allowed: !!member,
    trip,
    member
  };

};

// SEND MESSAGE
const sendMessage = async (req, res) => {

  try {

    const { message } = req.body;
    const tripId = req.params.tripId;

    // Validate message
    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must contain between 1 and 2000 characters."
      });
    }

    // Check trip access
    const access = await checkTripAccess(tripId, req.user.id);

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this trip."
      });
    }

    // Save message
    const newMessage = await ChatMessage.create({
      tripId,
      sender: req.user.id,
      message: message.trim()
    });

    // Send real-time message
    const io = req.app.get("io");

    if (io) {
      io.to(tripId).emit("newMessage", {
        _id: newMessage._id,
        tripId: newMessage.tripId,
        sender: newMessage.sender,
        message: newMessage.message,
        createdAt: newMessage.createdAt
      });
    }

    res.status(201).json({
      success: true,
      message: "Message sent successfully.",
      chatMessage: newMessage
    });

  } catch (error) {

    console.error("Send message error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to send message. Please try again."
    });

  }

};

// GET ALL TRIP MESSAGES
const getMessages = async (req, res) => {

  try {

    const tripId = req.params.tripId;

    // Check trip access
    const access = await checkTripAccess(tripId, req.user.id);

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this trip."
      });
    }

    // Get messages
    const messages = await ChatMessage.find({ tripId })
      .populate("sender", "name")
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: messages.length,
      messages
    });

  } catch (error) {

    console.error("Get messages error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve messages. Please try again."
    });

  }

};

// DELETE CHAT MESSAGE
const deleteMessage = async (req, res) => {

  try {

    const messageId = req.params.messageId;

    // Validate message ID
    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID."
      });
    }

    // Find message
    const chatMessage = await ChatMessage.findById(messageId);

    if (!chatMessage) {
      return res.status(404).json({
        success: false,
        message: "Message not found."
      });
    }

    // Check trip access
    const access = await checkTripAccess(
      chatMessage.tripId,
      req.user.id
    );

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this trip."
      });
    }

    // Check deletion permission
    const isSender =
      chatMessage.sender.toString() === req.user.id.toString();

    const isTripCreator =
      access.trip.createdBy.toString() === req.user.id.toString();

    const isAdmin =
      access.member &&
      (access.member.role === "owner" ||
       access.member.role === "admin");

    if (!isSender && !isTripCreator && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this message."
      });
    }

    // Delete message
    await ChatMessage.findByIdAndDelete(messageId);

    // Notify other users
    const io = req.app.get("io");

    if (io) {
      io.to(chatMessage.tripId.toString()).emit("messageDeleted", {
        messageId: chatMessage._id
      });
    }

    res.status(200).json({
      success: true,
      message: "Chat message deleted successfully."
    });

  } catch (error) {

    console.error("Delete message error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete message. Please try again."
    });

  }

};

// Export functions
module.exports = {
  sendMessage,
  getMessages,
  deleteMessage
};
