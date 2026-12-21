
const mongoose = require("mongoose");

// Construction Phases
const constructionPhases = [
  "approvals_earthwork",
  "grey_structure",
  "concealed_mep",
  "turnkey_finishing",
];

const expenseSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    // Construction Phase
    phase: {
      type: String,
      enum: constructionPhases,
    },

    expenseTitle: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Material",
        "Labor",
        "Transportation",
        "Equipment",
        "Other",
      ],
    },

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    expenseDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Expense", expenseSchema);
