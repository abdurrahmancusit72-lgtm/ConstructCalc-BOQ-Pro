
const express = require("express");
const router = express.Router();

const {
  getExpenses,
  createExpense,
  deleteExpense,
  updateExpense,
} = require("../controllers/expenseController");

const {
  protect,
  requireCompany,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Get expenses
router.get(
  "/",
  protect,
  requireCompany,
  authorizeRoles(
    "builder_admin",
    "site_engineer",
    "quantity_surveyor",
    "client"
  ),
  getExpenses
);

// Create expense
router.post(
  "/",
  protect,
  requireCompany,
  authorizeRoles("builder_admin", "site_engineer"),
  createExpense
);

// Update expense
router.put(
  "/:id",
  protect,
  requireCompany,
  authorizeRoles("builder_admin", "site_engineer"),
  updateExpense
);

// Delete expense
router.delete(
  "/:id",
  protect,
  requireCompany,
  authorizeRoles("builder_admin", "site_engineer"),
  deleteExpense
);

module.exports = router;
