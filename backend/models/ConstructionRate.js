
const mongoose = require("mongoose");

const constructionRateSchema = new mongoose.Schema(
  {
    city: {
      type: String,
      required: true,
      enum: ["Peshawar", "Lahore", "Islamabad", "Karachi"],
    },

    quality: {
      type: String,
      required: true,
      enum: ["Economy", "Standard", "Premium", "Luxury"],
    },

    ratePerSqFt: {
      type: Number,
      required: true,
      min: 1,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

constructionRateSchema.index(
  { city: 1, quality: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "ConstructionRate",
  constructionRateSchema
);
