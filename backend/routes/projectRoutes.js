
const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles,
  requireCompany,
} = require("../middleware/authMiddleware");

const {
  createProject,
  getProjects,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

// Create Project - Builder Admin
router.post(
  "/",
  protect,
  requireCompany,
  authorizeRoles("builder_admin"),
  createProject
);

// Get Projects - All Company Members
router.get(
  "/",
  protect,
  requireCompany,
  authorizeRoles(
    "builder_admin",
    "client",
    "site_engineer",
    "quantity_surveyor"
  ),
  getProjects
);

// Update Project and Assign Team Members - Builder Admin
router.put(
  "/:id",
  protect,
  requireCompany,
  authorizeRoles("builder_admin"),
  updateProject
);

// Delete Project - Builder Admin
router.delete(
  "/:id",
  protect,
  requireCompany,
  authorizeRoles("builder_admin"),
  deleteProject
);

module.exports = router;
