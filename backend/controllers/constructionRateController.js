
const ConstructionRate = require("../models/ConstructionRate");

// Get all construction rates
const getRates = async (req, res) => {
  try {
    const rates = await ConstructionRate.find().sort({
      city: 1,
      quality: 1,
    });

    res.status(200).json({
      success: true,
      count: rates.length,
      rates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create or update a construction rate
const saveRate = async (req, res) => {
  try {
    const { city, quality, ratePerSqFt } = req.body;

    if (!city || !quality || ratePerSqFt === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide city, quality and rate.",
      });
    }

    const rate = Number(ratePerSqFt);

    if (!Number.isFinite(rate) || rate <= 0) {
      return res.status(400).json({
        success: false,
        message: "Rate must be a positive number.",
      });
    }

    const savedRate = await ConstructionRate.findOneAndUpdate(
      { city, quality },
      {
        city,
        quality,
        ratePerSqFt: rate,
        updatedBy: req.user._id,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Construction rate saved successfully.",
      rate: savedRate,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getRates,
  saveRate,
};
