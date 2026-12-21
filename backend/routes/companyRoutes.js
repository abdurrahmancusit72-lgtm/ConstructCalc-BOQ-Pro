
const express = require("express");
const router = express.Router();

const {
  createCompany,
  getMyCompany,
} = require("../controllers/companyController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.post(
  "/",
  protect,
  authorizeRoles("builder_admin"),
  createCompany
);

router.get(
  "/my-company",
  protect,
  authorizeRoles("builder_admin"),
  getMyCompany
);

module.exports = router;
