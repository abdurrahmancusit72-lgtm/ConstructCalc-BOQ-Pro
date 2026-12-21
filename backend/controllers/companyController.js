
const Company = require("../models/Company");
const User = require("../models/User");

// Create Company Workspace
const createCompany = async (req, res) => {
  try {
    const { companyName, city } = req.body;

    if (!companyName || !city) {
      return res.status(400).json({
        success: false,
        message: "Company name and city are required.",
      });
    }

    if (req.user.company) {
      return res.status(400).json({
        success: false,
        message: "You already have a company workspace.",
      });
    }

    const company = await Company.create({
      companyName,
      city,
      owner: req.user._id,
    });

    req.user.company = company._id;
    await req.user.save();

    res.status(201).json({
      success: true,
      message: "Company workspace created successfully.",
      company,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get My Company Workspace
const getMyCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.user.company);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company workspace not found.",
      });
    }

    res.status(200).json({
      success: true,
      company,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createCompany,
  getMyCompany,
};
