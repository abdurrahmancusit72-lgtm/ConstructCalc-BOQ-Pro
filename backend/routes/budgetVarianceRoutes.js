const express = require("express");
const router = express.Router();

const {
  getBudgetVariance,
} = require("../controllers/budgetVarianceController");

const {
  protect,
  requireCompany,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Get project budget variance
router.get(
  "/:projectId",
  protect,
  requireCompany,
  authorizeRoles(
    "builder_admin",
    "quantity_surveyor",
    "site_engineer",
    "client"
  ),
  getBudgetVariance
);

module.exports = router;