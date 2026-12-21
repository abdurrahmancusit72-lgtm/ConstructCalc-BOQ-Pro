
const express = require("express");
const router = express.Router();

const {
  protect,
  requireCompany,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  createTeamMember,
  getTeamMembers,
} = require("../controllers/teamController");

// Create Team Member - Builder Admin Only
router.post(
  "/",
  protect,
  requireCompany,
  authorizeRoles("builder_admin"),
  createTeamMember
);

// Get Company Team Members - Builder Admin Only
router.get(
  "/",
  protect,
  requireCompany,
  authorizeRoles("builder_admin"),
  getTeamMembers
);

module.exports = router;
