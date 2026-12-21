
const mongoose = require("mongoose");

// Construction Phases
const constructionPhases = [
  "approvals_earthwork",
  "grey_structure",
  "concealed_mep",
  "turnkey_finishing",
];

// BOQ Item Schema
const boqItemSchema = new mongoose.Schema({
  itemName: {
    type: String,
    required: true,
    trim: true,
  },

  phase: {
    type: String,
    enum: constructionPhases,
    default: "grey_structure",
  },

  category: {
    type: String,
    default: "General",
  },

  unit: {
    type: String,
    required: true,
  },

  quantity: {
    type: Number,
    required: true,
    min: 0,
  },

  rate: {
    type: Number,
    required: true,
    min: 0,
  },

  amount: {
    type: Number,
    default: 0,
    min: 0,
  },
});

// Main BOQ Schema
const boqSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      index: true,
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // BOQ Status
    status: {
      type: String,
      enum: ["draft", "approved", "finalized"],
      default: "draft",
      index: true,
    },

    items: [boqItemSchema],

    totalAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

// Automatically calculate item amounts and total BOQ amount
boqSchema.pre("validate", function () {
  this.items.forEach((item) => {
    item.amount = Number(
      (item.quantity * item.rate).toFixed(2)
    );
  });

  this.totalAmount = Number(
    this.items.reduce((total, item) => {
      return total + item.amount;
    }, 0).toFixed(2)
  );
});

module.exports = mongoose.model("BOQ", boqSchema);
