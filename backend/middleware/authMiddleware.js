
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Company = require("../models/Company");

// Authentication Middleware
const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        message: "Not authorized, no token provided",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id)
      .select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    // Attach latest user information
    req.user = user;

    // Attach company information if assigned
    if (user.company) {
      const company = await Company.findById(user.company);

      if (!company || company.status !== "active") {
        return res.status(403).json({
          message: "Company workspace is inactive or unavailable",
        });
      }

      req.company = company;
    } else {
      req.company = null;
    }

    next();

  } catch (error) {
    console.error("Authentication Error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

// Role-Based Authorization
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied: You do not have permission",
      });
    }

    next();
  };
};

// Company Workspace Authorization
const requireCompany = (req, res, next) => {
  if (!req.user || !req.company || !req.user.company) {
    return res.status(403).json({
      message: "Company workspace access required",
    });
  }

  next();
};

module.exports = {
  protect,
  authorizeRoles,
  requireCompany,
};
