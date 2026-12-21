
const express = require("express");
const router = express.Router();

const {
  generateSmartBOQ,
  generateSteelBBS,
  generateConcreteMix,
  createBOQ,
  getBOQs,
} = require("../controllers/boqController");

const {
  protect,
  requireCompany,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Generate Smart BOQ Preview
router.post(
  "/generate",
  protect,
  requireCompany,
  authorizeRoles("builder_admin", "quantity_surveyor"),
  generateSmartBOQ
);

// Calculate Steel BBS
router.post(
  "/steel-bbs",
  protect,
  requireCompany,
  authorizeRoles("builder_admin", "quantity_surveyor"),
  generateSteelBBS
);

// Calculate Concrete Mix
router.post(
  "/concrete-mix",
  protect,
  requireCompany,
  authorizeRoles("builder_admin", "quantity_surveyor"),
  generateConcreteMix
);

// Create BOQ
router.post(
  "/",
  protect,
  requireCompany,
  authorizeRoles("builder_admin", "quantity_surveyor"),
  createBOQ
);

// Get Company BOQs
router.get(
  "/",
  protect,
  requireCompany,
  authorizeRoles(
    "builder_admin",
    "quantity_surveyor",
    "site_engineer",
    "client"
  ),
  getBOQs  
);

module.exports = router;
