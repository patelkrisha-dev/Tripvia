// Import express
const express = require("express");

// Create router
const router = express.Router();

// Import authentication middleware
const protect = require("../middleware/authMiddleware");

// Import controller
const {
  addTripMember,
  getTripMembers,
  removeTripMember,
  acceptTripInvitation,
  getPendingInvitations
} = require("../controllers/tripMemberController");

// Add member to trip
router.post("/:tripId/members", protect, addTripMember);

// Get all trip members
router.get("/:tripId/members", protect, getTripMembers);

// Accept trip invitation
router.put("/:tripId/members/accept", protect, acceptTripInvitation);

// Remove trip member
router.delete("/members/:memberId", protect, removeTripMember);

// Get pending invitations
router.get(
  "/members/invitations/pending",
  protect,
  getPendingInvitations
);

// Export router
module.exports = router;