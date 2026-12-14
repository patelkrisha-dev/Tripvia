
// Import mongoose
const mongoose = require("mongoose");

// Import models
const TripMember = require("../models/TripMember");
const Trip = require("../models/trip");
const User = require("../models/user");

// Check whether user can access a trip
const checkTripAccess = async (tripId, userId) => {
  const trip = await Trip.findById(tripId);

  if (!trip) {
    return { allowed: false, trip: null, member: null };
  }

  // Check if user created the trip
  const isCreator = trip.createdBy.toString() === userId;

  // Check accepted membership
  const member = await TripMember.findOne({
    trip: tripId,
    user: userId,
    status: "accepted"
  });

  return {
    allowed: isCreator || !!member,
    trip,
    member,
    isCreator
  };
};

// ADD TRIP MEMBER USING EMAIL
const addTripMember = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { email } = req.body;

    // Validate trip ID
    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID."
      });
    }

    // Validate email
    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    // Check trip access and permissions
    const access = await checkTripAccess(tripId, req.user.id);

    if (!access.trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found."
      });
    }

    const isAdmin =
      access.member && access.member.role === "admin";

    if (!access.isCreator && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only the trip creator or an admin can add members."
      });
    }

    // Find registered user using email
    const user = await User.findOne({
      email: normalizedEmail
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No Tripvia account found with this email address."
      });
    }

    // Prevent inviting yourself
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot add yourself to your own trip."
      });
    }

    // Check existing membership or pending invitation
    const existingMember = await TripMember.findOne({
      trip: tripId,
      user: user._id
    });

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: "User is already a member or has a pending invitation."
      });
    }

    // Create invitation
    const member = await TripMember.create({
      trip: tripId,
      user: user._id,
      role: "member",
      status: "pending"
    });

    res.status(201).json({
      success: true,
      message: "Member invitation created successfully.",
      member: {
        _id: member._id,
        user: {
          name: user.name,
          email: user.email
        },
        role: member.role,
        status: member.status
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ACCEPT TRIP INVITATION
const acceptTripInvitation = async (req, res) => {
  try {
    const { tripId } = req.params;

    // Validate trip ID
    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID."
      });
    }

    // Find the logged-in user's pending invitation
    const invitation = await TripMember.findOne({
      trip: tripId,
      user: req.user.id,
      status: "pending"
    });

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "No pending invitation found for this trip."
      });
    }

    // Accept invitation
    invitation.status = "accepted";
    await invitation.save();

    res.status(200).json({
      success: true,
      message: "Trip invitation accepted successfully."
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET PENDING INVITATIONS
const getPendingInvitations = async (req, res) => {
  try {
    // Find invitations belonging to the logged-in user
    const invitations = await TripMember.find({
      user: req.user.id,
      status: "pending"
    })
      .populate("trip", "tripName destination startDate endDate")
      .populate("user", "name email");

    res.status(200).json({
      success: true,
      count: invitations.length,
      invitations
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};



// GET ALL TRIP MEMBERS
const getTripMembers = async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trip ID."
      });
    }

    // Check whether logged-in user can access this trip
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

    const members = await TripMember.find({
      trip: tripId
    }).populate("user", "name email");

    res.status(200).json({
      success: true,
      count: members.length,
      members
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// REMOVE TRIP MEMBER
const removeTripMember = async (req, res) => {
  try {
    const { memberId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID."
      });
    }

    // Find member
    const member = await TripMember.findById(memberId);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found."
      });
    }

    // Check trip
    const access = await checkTripAccess(
      member.trip.toString(),
      req.user.id
    );

    if (!access.trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found."
      });
    }

    const isAdmin =
      access.member && access.member.role === "admin";

    if (!access.isCreator && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only the trip creator or an admin can remove members."
      });
    }

    // Protect the owner
    if (member.role === "owner") {
      return res.status(403).json({
        success: false,
        message: "The trip owner cannot be removed."
      });
    }

    // Admins cannot remove other admins
    if (isAdmin && member.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admins cannot remove other admins."
      });
    }

    await TripMember.findByIdAndDelete(memberId);

    // Remove member successfully
    res.status(200).json({
      success: true,
      message: "Member removed successfully."
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Export controllers
module.exports = {
  addTripMember,
  getTripMembers,
  removeTripMember,
  acceptTripInvitation,
    getPendingInvitations
};
