
const express = require("express");
const router = express.Router();

const {
  createMaterialRate,
  getMaterialRates,
  updateMaterialRate,
  deleteMaterialRate,
} = require("../controllers/materialRateController");

const {
  protect,
  requireCompany,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Get all material rates
router.get(
  "/",
  protect,
  requireCompany,
  getMaterialRates
);

// Add a material rate
router.post(
  "/",
  protect,
  requireCompany,
  authorizeRoles("builder_admin"),
  createMaterialRate
);

// Update a material rate
router.put(
  "/:id",
  protect,
  requireCompany,
  authorizeRoles("builder_admin"),
  updateMaterialRate
);

// Deactivate a material rate
router.delete(
  "/:id",
  protect,
  requireCompany,
  authorizeRoles("builder_admin"),
  deleteMaterialRate
);

module.exports = router;
