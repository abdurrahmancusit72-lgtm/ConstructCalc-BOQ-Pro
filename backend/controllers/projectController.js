
const Project = require("../models/Project");
const User = require("../models/User");

// Validate assigned users
const validateAssignedUser = async (userId, role, company) => {
  if (!userId) return true;

  const user = await User.findOne({
    _id: userId,
    company: company,
    role: role,
  });

  return !!user;
};

// Create Construction Project
const createProject = async (req, res) => {
  try {
    const {
      projectName,
      location,
      city,
      plotSize,
      coveredArea,
      floorCount,
      finishTier,
      wastageBuffer,
      concreteMixRatio,
      estimatedBudget,
    } = req.body;

    if (
      !projectName ||
      !location ||
      !city ||
      !plotSize ||
      estimatedBudget === undefined
    ) {
      return res.status(400).json({
        message: "Please fill all required project fields",
      });
    }

    if (!req.user.company) {
      return res.status(403).json({
        message: "Company workspace required",
      });
    }

    const project = await Project.create({
      projectName,
      location,
      city,
      plotSize,
      coveredArea,
      floorCount,
      finishTier,
      wastageBuffer,
      concreteMixRatio,
      estimatedBudget,
      createdBy: req.user._id,
      company: req.user.company,
    });

    res.status(201).json({
      message: "Construction project created successfully!",
      project,
    });

  } catch (error) {
    console.error("Project Creation Error:", error.message);

    res.status(500).json({
      message: "Server error while creating project",
    });
  }
};

// Get Company Projects
const getProjects = async (req, res) => {
  try {
    if (!req.user.company) {
      return res.status(403).json({
        message: "Company workspace required",
      });
    }

    const filter = {
      company: req.user.company,
    };

    if (req.user.role === "client") {
      filter.client = req.user._id;
    }

    if (req.user.role === "site_engineer") {
      filter.siteEngineer = req.user._id;
    }

    if (req.user.role === "quantity_surveyor") {
      filter.quantitySurveyor = req.user._id;
    }

    const projects = await Project.find(filter)
      .populate("client", "name email")
      .populate("siteEngineer", "name email")
      .populate("quantitySurveyor", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: projects.length,
      projects,
    });

  } catch (error) {
    console.error("Get Projects Error:", error.message);

    res.status(500).json({
      message: "Server error while fetching projects",
    });
  }
};

// Update Construction Project
const updateProject = async (req, res) => {
  try {
    const {
      projectName,
      location,
      city,
      plotSize,
      coveredArea,
      floorCount,
      finishTier,
      wastageBuffer,
      concreteMixRatio,
      estimatedBudget,
      client,
      siteEngineer,
      quantitySurveyor,
      status,
    } = req.body;

    const updateData = {};

    if (projectName !== undefined) updateData.projectName = projectName;
    if (location !== undefined) updateData.location = location;
    if (city !== undefined) updateData.city = city;
    if (plotSize !== undefined) updateData.plotSize = plotSize;
    if (coveredArea !== undefined) updateData.coveredArea = coveredArea;

    // Smart BOQ Configuration
    if (floorCount !== undefined) updateData.floorCount = floorCount;
    if (finishTier !== undefined) updateData.finishTier = finishTier;
    if (wastageBuffer !== undefined) updateData.wastageBuffer = wastageBuffer;
    if (concreteMixRatio !== undefined) {
      updateData.concreteMixRatio = concreteMixRatio;
    }

    if (estimatedBudget !== undefined) {
      updateData.estimatedBudget = estimatedBudget;
    }

    if (status !== undefined) updateData.status = status;

    // Validate Client
    if (client !== undefined) {
      const valid = await validateAssignedUser(
        client,
        "client",
        req.user.company
      );

      if (!valid) {
        return res.status(400).json({
          message: "Invalid client or client belongs to another company",
        });
      }

      updateData.client = client || null;
    }

    // Validate Site Engineer
    if (siteEngineer !== undefined) {
      const valid = await validateAssignedUser(
        siteEngineer,
        "site_engineer",
        req.user.company
      );

      if (!valid) {
        return res.status(400).json({
          message: "Invalid site engineer or company mismatch",
        });
      }

      updateData.siteEngineer = siteEngineer || null;
    }

    // Validate Quantity Surveyor
    if (quantitySurveyor !== undefined) {
      const valid = await validateAssignedUser(
        quantitySurveyor,
        "quantity_surveyor",
        req.user.company
      );

      if (!valid) {
        return res.status(400).json({
          message: "Invalid quantity surveyor or company mismatch",
        });
      }

      updateData.quantitySurveyor = quantitySurveyor || null;
    }

    const project = await Project.findOneAndUpdate(
      {
        _id: req.params.id,
        company: req.user.company,
      },
      updateData,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("client", "name email")
      .populate("siteEngineer", "name email")
      .populate("quantitySurveyor", "name email");

    if (!project) {
      return res.status(404).json({
        message: "Project not found in your company!",
      });
    }

    res.status(200).json({
      message: "Project updated successfully!",
      project,
    });

  } catch (error) {
    console.error("Update Project Error:", error.message);

    res.status(500).json({
      message: "Error updating project",
    });
  }
};

// Delete Construction Project
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      company: req.user.company,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found in your company!",
      });
    }

    res.status(200).json({
      message: "Project deleted successfully!",
    });

  } catch (error) {
    console.error("Delete Project Error:", error.message);

    res.status(500).json({
      message: "Error deleting project",
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  updateProject,
  deleteProject,
};
