
const express = require("express");
const router = express.Router();

const { getRateHistory } = require("../controllers/rateHistoryController");

const { protect } = require("../middleware/authMiddleware");

// Get rate update history
router.get("/", protect, getRateHistory);

module.exports = router;
