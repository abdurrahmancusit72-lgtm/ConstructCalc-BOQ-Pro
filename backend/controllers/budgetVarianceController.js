
const BOQ = require("../models/BOQ");
const Expense = require("../models/Expense");
const Project = require("../models/Project");

const constructionPhases = [
  {
    key: "approvals_earthwork",
    name: "Approvals & Earthwork",
  },
  {
    key: "grey_structure",
    name: "Grey Structure",
  },
  {
    key: "concealed_mep",
    name: "Concealed MEP",
  },
  {
    key: "turnkey_finishing",
    name: "Turnkey Finishing",
  },
];

// Get phase-wise budget variance
const getBudgetVariance = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findOne({
      _id: projectId,
      company: req.user.company,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    const boqs = await BOQ.find({
      project: projectId,
      company: req.user.company,
    });

    const expenses = await Expense.find({
      project: projectId,
      company: req.user.company,
    });

    const phaseVariance = constructionPhases.map((phase) => {
      let estimatedCost = 0;
      let actualCost = 0;

      boqs.forEach((boq) => {
        boq.items.forEach((item) => {
          if (item.phase === phase.key) {
            estimatedCost += Number(item.amount || 0);
          }
        });
      });

      expenses.forEach((expense) => {
        if (expense.phase === phase.key) {
          actualCost += Number(expense.amount || 0);
        }
      });

      const variance = estimatedCost - actualCost;

      const usagePercentage =
        estimatedCost > 0
          ? (actualCost / estimatedCost) * 100
          : 0;

      return {
        phase: phase.key,
        phaseName: phase.name,
        estimatedCost,
        actualCost,
        variance,
        usagePercentage: Number(usagePercentage.toFixed(2)),
        overrunAlert:
          estimatedCost > 0 && usagePercentage >= 80,
      };
    });

    return res.status(200).json({
      message: "Budget variance fetched successfully",
      project: project.projectName,
      phaseVariance,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to calculate budget variance",
      error: error.message,
    });
  }
};

module.exports = {
  getBudgetVariance,
};
