
const BOQ = require("../models/BOQ");
const Project = require("../models/Project");

const {
  generateSmartBOQ: calculateSmartBOQ,
  calculateSteelBBS,
  calculateConcreteMix,
} = require("../utils/smartBOQCalculator");

const allowedPhases = [
  "approvals_earthwork",
  "grey_structure",
  "concealed_mep",
  "turnkey_finishing",
];

const phaseNames = {
  approvals_earthwork: "Approvals & Earthwork",
  grey_structure: "Grey Structure",
  concealed_mep: "Concealed MEP",
  turnkey_finishing: "Turnkey Finishing",
};

// Generate Smart BOQ Preview
const generateSmartBOQ = async (req, res) => {
  try {
    const { projectId } = req.body;

    if (!req.user.company) {
      return res.status(403).json({
        message: "Company workspace required",
      });
    }

    if (!projectId) {
      return res.status(400).json({
        message: "Project ID is required",
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      company: req.user.company,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found in your company",
      });
    }

    if (
      req.user.role === "quantity_surveyor" &&
      String(project.quantitySurveyor) !== String(req.user._id)
    ) {
      return res.status(403).json({
        message: "You are not assigned to this project",
      });
    }

    // Generate BOQ using project configuration
    const smartBOQ = calculateSmartBOQ({
      coveredArea: project.coveredArea,
      floorCount: project.floorCount,
      wastageBuffer: project.wastageBuffer,
      finishTier: project.finishTier,
    });

    // Calculate preliminary concrete material requirements
    const concreteMix = calculateConcreteMix({
      wetVolumeCft: smartBOQ.items
        .filter((item) => item.itemName === "RCC Concrete")
        .reduce((total, item) => total + item.quantity, 0),
      mixRatio: project.concreteMixRatio || "1:2:4",
    });

    const phaseSummary = smartBOQ.phaseSummary.map((phase) => ({
      ...phase,
      phaseName: phaseNames[phase.phase],
    }));

    res.status(200).json({
      message: "Smart BOQ generated successfully!",
      project: {
        id: project._id,
        projectName: project.projectName,
        city: project.city,
        coveredArea: project.coveredArea,
        floorCount: project.floorCount,
        finishTier: project.finishTier,
        wastageBuffer: project.wastageBuffer,
        concreteMixRatio: project.concreteMixRatio,
      },
      smartBOQ: {
        ...smartBOQ,
        phaseSummary,
      },
      concreteMix,
      steelBBS: {
        message:
          "Enter actual steel bar diameters, quantities and lengths to calculate BBS.",
        supportedDiameters: [8, 10, 12, 16],
        totalWeightKg: 0,
        bars: [],
      },
    });
  } catch (error) {
    console.error("Generate Smart BOQ Error:", error.message);

    res.status(400).json({
      message: error.message,
    });
  }
};

// Calculate Steel BBS
const generateSteelBBS = async (req, res) => {
  try {
    const { projectId, bars } = req.body;

    if (!req.user.company) {
      return res.status(403).json({
        message: "Company workspace required",
      });
    }

    if (!projectId || !Array.isArray(bars) || bars.length === 0) {
      return res.status(400).json({
        message: "Project ID and steel bar details are required",
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      company: req.user.company,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found in your company",
      });
    }

    if (
      req.user.role === "quantity_surveyor" &&
      String(project.quantitySurveyor) !== String(req.user._id)
    ) {
      return res.status(403).json({
        message: "You are not assigned to this project",
      });
    }

    const result = calculateSteelBBS(bars);

    res.status(200).json({
      message: "Steel BBS calculated successfully!",
      project: project.projectName,
      steelBBS: result,
    });
  } catch (error) {
    console.error("Steel BBS Error:", error.message);

    res.status(400).json({
      message: error.message,
    });
  }
};

// Calculate Concrete Mix
const generateConcreteMix = async (req, res) => {
  try {
    const { projectId, wetVolumeCft, mixRatio } = req.body;

    if (!req.user.company) {
      return res.status(403).json({
        message: "Company workspace required",
      });
    }

    if (!projectId) {
      return res.status(400).json({
        message: "Project ID is required",
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      company: req.user.company,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found in your company",
      });
    }

    if (
      req.user.role === "quantity_surveyor" &&
      String(project.quantitySurveyor) !== String(req.user._id)
    ) {
      return res.status(403).json({
        message: "You are not assigned to this project",
      });
    }

    const result = calculateConcreteMix({
      wetVolumeCft,
      mixRatio: mixRatio || project.concreteMixRatio || "1:2:4",
    });

    res.status(200).json({
      message: "Concrete mix calculated successfully!",
      project: project.projectName,
      concreteMix: result,
    });
  } catch (error) {
    console.error("Concrete Mix Error:", error.message);

    res.status(400).json({
      message: error.message,
    });
  }
};

// Create BOQ
const createBOQ = async (req, res) => {
  try {
    const { projectId, items } = req.body;

    if (!req.user.company) {
      return res.status(403).json({
        message: "Company workspace required",
      });
    }

    if (!projectId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Project and BOQ items are required",
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      company: req.user.company,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found in your company",
      });
    }

    if (
      req.user.role === "quantity_surveyor" &&
      String(project.quantitySurveyor) !== String(req.user._id)
    ) {
      return res.status(403).json({
        message: "You are not assigned to this project",
      });
    }

    const preparedItems = items.map((item) => {
      const quantity = Number(item.quantity);
      const rate = Number(item.rate);
      const phase = item.phase || "grey_structure";

      if (
        !item.itemName ||
        !item.itemName.trim() ||
        !item.unit ||
        !Number.isFinite(quantity) ||
        !Number.isFinite(rate) ||
        quantity < 0 ||
        rate < 0 ||
        !allowedPhases.includes(phase)
      ) {
        throw new Error(
          "Invalid BOQ item details or construction phase"
        );
      }

      return {
        itemName: item.itemName.trim(),
        phase,
        category: item.category || "General",
        unit: item.unit,
        quantity,
        rate,
        amount: Number((quantity * rate).toFixed(2)),
      };
    });

    const totalAmount = Number(
      preparedItems
        .reduce((total, item) => total + item.amount, 0)
        .toFixed(2)
    );

    const phaseSummary = allowedPhases.map((phase) => {
      const phaseItems = preparedItems.filter(
        (item) => item.phase === phase
      );

      const phaseTotal = Number(
        phaseItems
          .reduce((total, item) => total + item.amount, 0)
          .toFixed(2)
      );

      return {
        phase,
        phaseName: phaseNames[phase],
        itemCount: phaseItems.length,
        totalAmount: phaseTotal,
      };
    });

    const boq = await BOQ.create({
      project: project._id,
      company: req.user.company,
      createdBy: req.user._id,
      items: preparedItems,
      totalAmount,
    });

    res.status(201).json({
      message: "BOQ created successfully!",
      boq,
      phaseSummary,
    });
  } catch (error) {
    console.error("Create BOQ Error:", error.message);

    res.status(400).json({
      message: error.message,
    });
  }
};

// Get Company BOQs
const getBOQs = async (req, res) => {
  try {
    if (!req.user.company) {
      return res.status(403).json({
        message: "Company workspace required",
      });
    }

    const projectFilter = {
      company: req.user.company,
    };

    if (req.user.role === "client") {
      projectFilter.client = req.user._id;
    }

    if (req.user.role === "site_engineer") {
      projectFilter.siteEngineer = req.user._id;
    }

    if (req.user.role === "quantity_surveyor") {
      projectFilter.quantitySurveyor = req.user._id;
    }

    const projects = await Project.find(projectFilter).select("_id");
    const projectIds = projects.map((project) => project._id);

    const boqs = await BOQ.find({
      company: req.user.company,
      project: { $in: projectIds },
    })
      .populate("project", "projectName city plotSize")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    const formattedBOQs = boqs.map((boq) => {
      const phaseSummary = allowedPhases.map((phase) => {
        const phaseItems = boq.items.filter(
          (item) => item.phase === phase
        );

        const phaseTotal = Number(
          phaseItems
            .reduce((total, item) => total + item.amount, 0)
            .toFixed(2)
        );

        return {
          ...{
            phase,
            phaseName: phaseNames[phase],
            itemCount: phaseItems.length,
            totalAmount: phaseTotal,
          },
        };
      });

      return {
        ...boq.toObject(),
        phaseSummary,
      };
    });

    res.status(200).json({
      count: formattedBOQs.length,
      boqs: formattedBOQs,
    });
  } catch (error) {
    console.error("Get BOQs Error:", error.message);

    res.status(500).json({
      message: "Error fetching BOQs",
    });
  }
};

module.exports = {
  generateSmartBOQ,
  generateSteelBBS,
  generateConcreteMix,
  createBOQ,
  getBOQs,
};
