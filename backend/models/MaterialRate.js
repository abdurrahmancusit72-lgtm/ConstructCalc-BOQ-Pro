
const mongoose = require("mongoose");

const materialRateSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: ["Material", "Labor", "Equipment", "Other"],
      required: true,
    },

    city: {
      type: String,
      enum: ["Peshawar", "Lahore", "Islamabad", "Karachi"],
      required: true,
    },

    unit: {
      type: String,
      enum: [
        "Bag",
        "Kg",
        "Ton",
        "CFT",
        "SFT",
        "RFT",
        "Nos",
        "Day",
        "Lump Sum",
      ],
      required: true,
    },

    rate: {
      type: Number,
      required: true,
      min: 0,
    },

    quality: {
      type: String,
      enum: ["Economy", "Standard", "Premium", "Luxury"],
      required: true,
      default: "Standard",
    },

    skillLevel: {
      type: String,
      enum: ["Unskilled", "Semi-Skilled", "Skilled", "Highly Skilled"],
      required: function () {
        return this.category === "Labor";
      },
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

materialRateSchema.index(
  { itemName: 1, city: 1, quality: 1 },
  { unique: true }
);

module.exports = mongoose.model("MaterialRate", materialRateSchema);
