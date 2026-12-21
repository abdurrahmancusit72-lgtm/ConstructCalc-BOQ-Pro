
const Expense = require("../models/Expense");
const Project = require("../models/Project");

// Check whether user can manage expenses
const canManageExpenses = (role) => {
  return ["builder_admin", "site_engineer"].includes(role);
};

// Get projects accessible to current user
const getAccessibleProjects = async (req) => {
  const filter = {
    company: req.user.company,
  };

  if (req.user.role === "client") {
    filter.client = req.user._id;
  }

  if (req.user.role === "site_engineer") {
    filter.siteEngineer = req.user._id;
  }

  if (req.user.role === "quantity_surveyor") {
    filter.quantitySurveyor = req.user._id;
  }

  return Project.find(filter).select("_id");
};

// Check expense project ownership and assignment
const verifyExpenseAccess = async (req, expense) => {
  const project = await Project.findOne({
    _id: expense.project,
    company: req.user.company,
  });

  if (!project) {
    return null;
  }

  if (
    req.user.role === "site_engineer" &&
    String(project.siteEngineer) !== String(req.user._id)
  ) {
    return null;
  }

  return project;
};

// Get all accessible expenses
const getExpenses = async (req, res) => {
  try {
    if (!req.user.company) {
      return res.status(403).json({
        success: false,
        message: "Company workspace required.",
      });
    }

    const projects = await getAccessibleProjects(req);
    const projectIds = projects.map((project) => project._id);

    const expenses = await Expense.find({
      project: { $in: projectIds },
    })
      .populate("project", "projectName city")
      .populate("recordedBy", "name")
      .sort({ expenseDate: -1 });

    res.status(200).json({
      success: true,
      count: expenses.length,
      expenses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create new expense
const createExpense = async (req, res) => {
  try {
    if (!canManageExpenses(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to create expenses.",
      });
    }

    const {
      project,
      expenseTitle,
      category,
      phase,
      amount,
      expenseDate,
      description,
    } = req.body;

    if (!project || !expenseTitle || !category || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required expense details.",
      });
    }

    const projectFilter = {
      _id: project,
      company: req.user.company,
    };

    if (req.user.role === "site_engineer") {
      projectFilter.siteEngineer = req.user._id;
    }

    const projectExists = await Project.findOne(projectFilter);

    if (!projectExists) {
      return res.status(404).json({
        success: false,
        message: "Project not found or not assigned to you.",
      });
    }

    const expenseAmount = Number(amount);

    if (!Number.isFinite(expenseAmount) || expenseAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Expense amount must be greater than zero.",
      });
    }

    const expense = await Expense.create({
      project: projectExists._id,
      expenseTitle,
      category,
      phase,
      amount: expenseAmount,
      expenseDate: expenseDate || Date.now(),
      description,
      recordedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Expense recorded successfully.",
      expense,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete expense
const deleteExpense = async (req, res) => {
  try {
    if (!canManageExpenses(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete expenses.",
      });
    }

    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    const project = await verifyExpenseAccess(req, expense);

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this expense.",
      });
    }

    await expense.deleteOne();

    res.status(200).json({
      success: true,
      message: "Expense deleted successfully.",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Update expense
const updateExpense = async (req, res) => {
  try {
    if (!canManageExpenses(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update expenses.",
      });
    }

    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    const project = await verifyExpenseAccess(req, expense);

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this expense.",
      });
    }

    const {
      expenseTitle,
      category,
      phase,
      amount,
      expenseDate,
      description,
    } = req.body;

    if (expenseTitle !== undefined) {
      if (
        typeof expenseTitle !== "string" ||
        !expenseTitle.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Expense title cannot be empty.",
        });
      }

      expense.expenseTitle = expenseTitle.trim();
    }

    if (category !== undefined) {
      expense.category = category;
    }

    if (phase !== undefined) {
      expense.phase = phase;
    }

    if (amount !== undefined) {
      const expenseAmount = Number(amount);

      if (!Number.isFinite(expenseAmount) || expenseAmount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Expense amount must be greater than zero.",
        });
      }

      expense.amount = expenseAmount;
    }

    if (expenseDate !== undefined) {
      expense.expenseDate = expenseDate;
    }

    if (description !== undefined) {
      expense.description = description;
    }

    await expense.save();

    res.status(200).json({
      success: true,
      message: "Expense updated successfully.",
      expense,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getExpenses,
  createExpense,
  deleteExpense,
  updateExpense,
};
