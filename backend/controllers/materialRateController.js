
const MaterialRate = require("../models/MaterialRate");
const RateHistory = require("../models/RateHistory");
const BOQ = require("../models/BOQ");
const Project = require("../models/Project");

// Recalculate matching active draft BOQs after a rate update
const recalculateDraftBOQs = async (materialRate) => {
  // Find projects in the same city as the updated rate
  const projects = await Project.find({
    city: materialRate.city,
  }).select("_id");

  const projectIds = projects.map((project) => project._id);

  if (projectIds.length === 0) {
    return 0;
  }

  // Only update draft BOQs
  const draftBOQs = await BOQ.find({
    project: { $in: projectIds },
    status: "draft",
  });

  let updatedCount = 0;

  for (const boq of draftBOQs) {
    let boqChanged = false;

    for (const item of boq.items) {
      const sameItemName =
        item.itemName.trim().toLowerCase() ===
        materialRate.itemName.trim().toLowerCase();

      const sameUnit =
        item.unit.trim().toLowerCase() ===
        materialRate.unit.trim().toLowerCase();

      if (sameItemName && sameUnit) {
        item.rate = materialRate.rate;
        boqChanged = true;
      }
    }

    if (boqChanged) {
      // Save triggers the BOQ pre-validate calculation
      await boq.save();
      updatedCount++;
    }
  }

  return updatedCount;
};

// Add a new material/labour rate
const createMaterialRate = async (req, res) => {
  try {
    const {
      itemName,
      category,
      city,
      unit,
      rate,
      quality,
      skillLevel,
    } = req.body;

    if (!itemName || !category || !city || !unit || rate === undefined) {
      return res.status(400).json({
        message: "Please provide all required rate details.",
      });
    }

    if (category === "Labor" && !skillLevel) {
      return res.status(400).json({
        message: "Skill level is required for labour rates.",
      });
    }

    const materialRate = await MaterialRate.create({
      itemName: itemName.trim(),
      category,
      city,
      unit,
      rate: Number(rate),
      quality: quality || "Standard",
      ...(category === "Labor" ? { skillLevel } : {}),
      updatedBy: req.user._id,
    });

    res.status(201).json({
      message: "Material rate added successfully!",
      materialRate,
    });
  } catch (error) {
    console.error("Create Material Rate Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "A rate for this item, city and quality already exists.",
      });
    }

    res.status(400).json({ message: error.message });
  }
};

// Get material rates with optional filters
const getMaterialRates = async (req, res) => {
  try {
    const { city, quality, category, search } = req.query;

    const filter = { isActive: true };

    if (city) filter.city = city;
    if (quality) filter.quality = quality;
    if (category) filter.category = category;

    if (search) {
      filter.itemName = {
        $regex: search,
        $options: "i",
      };
    }

    const rates = await MaterialRate.find(filter)
      .populate("updatedBy", "name")
      .sort({ itemName: 1 });

    res.status(200).json({
      count: rates.length,
      rates,
    });
  } catch (error) {
    console.error("Get Material Rates Error:", error);
    res.status(500).json({
      message: "Failed to fetch material rates.",
    });
  }
};

// Update rate, save history and recalculate draft BOQs
const updateMaterialRate = async (req, res) => {
  try {
    const allowedFields = [
      "itemName",
      "category",
      "city",
      "unit",
      "rate",
      "quality",
      "skillLevel",
      "isActive",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.rate !== undefined) {
      updates.rate = Number(updates.rate);
    }

    const existingRate = await MaterialRate.findById(req.params.id);

    if (!existingRate) {
      return res.status(404).json({
        message: "Material rate not found.",
      });
    }

    const finalCategory = updates.category || existingRate.category;
    const finalSkillLevel =
      updates.skillLevel || existingRate.skillLevel;

    if (finalCategory === "Labor" && !finalSkillLevel) {
      return res.status(400).json({
        message: "Skill level is required for labour rates.",
      });
    }

    const materialRate = await MaterialRate.findByIdAndUpdate(
      req.params.id,
      {
        ...updates,
        updatedBy: req.user._id,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    let recalculatedBOQs = 0;

    if (
      updates.rate !== undefined &&
      existingRate.rate !== materialRate.rate
    ) {
      // Save rate history
      await RateHistory.create({
        materialRate: materialRate._id,
        itemName: materialRate.itemName,
        category: materialRate.category,
        city: materialRate.city,
        oldRate: existingRate.rate,
        newRate: materialRate.rate,
        changedBy: req.user._id,
      });

      // Recalculate matching draft BOQs
      try {
        recalculatedBOQs = await recalculateDraftBOQs(materialRate);
      } catch (recalculationError) {
        console.error(
          "Draft BOQ Recalculation Error:",
          recalculationError
        );
      }
    }

    res.status(200).json({
      message: "Material rate updated successfully!",
      materialRate,
      recalculatedBOQs,
    });
  } catch (error) {
    console.error("Update Material Rate Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This item, city and quality combination already exists.",
      });
    }

    res.status(400).json({ message: error.message });
  }
};

// Deactivate a rate instead of permanently deleting it
const deleteMaterialRate = async (req, res) => {
  try {
    const materialRate = await MaterialRate.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!materialRate) {
      return res.status(404).json({
        message: "Material rate not found.",
      });
    }

    res.status(200).json({
      message: "Material rate deactivated successfully!",
    });
  } catch (error) {
    console.error("Delete Material Rate Error:", error);

    res.status(500).json({
      message: "Failed to deactivate material rate.",
    });
  }
};

module.exports = {
  createMaterialRate,
  getMaterialRates,
  updateMaterialRate,
  deleteMaterialRate,
};
