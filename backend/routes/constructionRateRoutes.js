
const express = require("express");
const router = express.Router();

const {
  getRates,
  saveRate,
} = require("../controllers/constructionRateController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Get all construction rates
router.get("/", protect, getRates);

// Create or update rates (Builder Admin only)
router.post(
  "/",
  protect,
  authorizeRoles("builder_admin"),
  saveRate
);

module.exports = router;
