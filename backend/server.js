
const express = require("express");
const cors = require("cors");
require("dotenv").config();

console.log("JWT_SECRET loaded:", Boolean(process.env.JWT_SECRET));

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const boqRoutes = require("./routes/boqRoutes");
const constructionRateRoutes = require("./routes/constructionRateRoutes");
const materialRateRoutes = require("./routes/materialRateRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const teamRoutes = require("./routes/teamRoutes");
const companyRoutes = require("./routes/companyRoutes");
const rateHistoryRoutes = require("./routes/rateHistoryRoutes");
const budgetVarianceRoutes = require("./routes/budgetVarianceRoutes");

const {
  protect,
  authorizeRoles
} = require("./middleware/authMiddleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect Database
connectDB();

// Main Route
app.get("/", (req, res) => {
  res.send("ConstructCalc & BOQ Pro Backend is Running Successfully!");
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// Project Routes
app.use("/api/projects", projectRoutes);

// BOQ Routes
app.use("/api/boq", boqRoutes);

// Construction Rates Routes
app.use("/api/construction-rates", constructionRateRoutes);

// Material Rates Routes
app.use("/api/material-rates", materialRateRoutes);

// Rate History Routes
app.use("/api/rate-history", rateHistoryRoutes);

// Site Operations - Expense Routes
app.use("/api/expenses", expenseRoutes);

// Budget Variance Routes
app.use("/api/budget-variance", budgetVarianceRoutes);

// Team Management Routes
app.use("/api/team", teamRoutes);

// Company Workspace Routes
app.use("/api/company", companyRoutes);

// Protected Test Route
app.get("/api/auth/profile", protect, (req, res) => {
  res.json({
    message: "Protected route accessed successfully!",
    user: req.user,
  });
});

// Admin Only Route
app.get(
  "/api/admin/dashboard",
  protect,
  authorizeRoles("builder_admin"),
  (req, res) => {
    res.json({
      message: "Welcome to Builder Admin Dashboard!",
      user: req.user,
    });
  }
);

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
