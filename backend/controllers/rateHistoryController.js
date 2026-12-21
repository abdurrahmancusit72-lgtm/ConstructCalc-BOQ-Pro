
const RateHistory = require("../models/RateHistory");

const getRateHistory = async (req, res) => {
  try {
    const { city, category, search } = req.query;

    const filter = {};

    if (city) filter.city = city;
    if (category) filter.category = category;

    if (search) {
      filter.itemName = {
        $regex: search,
        $options: "i",
      };
    }

    const history = await RateHistory.find(filter)
      .populate("changedBy", "name email")
      .populate("materialRate", "itemName")
      .sort({ changedAt: -1 });

    res.status(200).json({
      count: history.length,
      history,
    });
  } catch (error) {
    console.error("Get Rate History Error:", error);

    res.status(500).json({
      message: "Failed to fetch rate history.",
    });
  }
};

module.exports = {
  getRateHistory,
};
