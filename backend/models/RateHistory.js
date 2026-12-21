
const mongoose = require("mongoose");

const rateHistorySchema = new mongoose.Schema(
  {
    materialRate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MaterialRate",
      required: true,
    },

    itemName: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    city: {
      type: String,
      required: true,
    },

    oldRate: {
      type: Number,
      required: true,
    },

    newRate: {
      type: Number,
      required: true,
    },

    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RateHistory", rateHistorySchema);
