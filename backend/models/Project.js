
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    projectName: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    plotSize: {
      type: String,
      required: true,
      enum: [
        "5 Marla",
        "7 Marla",
        "10 Marla",
        "1 Kanal",
        "Commercial",
      ],
    },

    coveredArea: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Smart BOQ Configuration
    floorCount: {
      type: Number,
      default: 1,
      min: 1,
      max: 10,
    },

    finishTier: {
      type: String,
      enum: [
        "Grey Structure Only",
        "Standard Turnkey",
        "Luxury Turnkey",
      ],
      default: "Standard Turnkey",
    },

    wastageBuffer: {
      type: Number,
      default: 5,
      min: 0,
      max: 20,
    },

    concreteMixRatio: {
      type: String,
      enum: ["1:4:8", "1:2:4", "1:1.5:3"],
      default: "1:2:4",
    },

    estimatedBudget: {
      type: Number,
      required: true,
      min: 0,
    },

    // Company Workspace
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    siteEngineer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    quantitySurveyor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    status: {
      type: String,
      enum: ["planning", "in_progress", "completed", "on_hold"],
      default: "planning",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Project", projectSchema);
