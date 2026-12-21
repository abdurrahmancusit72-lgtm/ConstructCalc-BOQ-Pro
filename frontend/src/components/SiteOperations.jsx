
import { useEffect, useState } from "react";
import {
  getProjects,
  getExpenses,
  createExpense,
  deleteExpense,
  updateExpense,
} from "../services/api";

function SiteOperations() {
  const [projects, setProjects] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [project, setProject] = useState("");
  const [expenseTitle, setExpenseTitle] = useState("");
  const [category, setCategory] = useState("Material");
  const [phase, setPhase] = useState("grey_structure");
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [description, setDescription] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const constructionPhases = [
    { value: "approvals_earthwork", label: "Approvals & Earthwork" },
    { value: "grey_structure", label: "Grey Structure" },
    { value: "concealed_mep", label: "Concealed MEP" },
    { value: "turnkey_finishing", label: "Turnkey Finishing" },
  ];

  const getPhaseLabel = (value) =>
    constructionPhases.find((item) => item.value === value)?.label || "Not assigned";

  // Load projects and expenses
  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [projectData, expenseData] = await Promise.all([
        getProjects(),
        getExpenses(),
      ]);

      const projectList = projectData.projects || [];

      setProjects(projectList);
      setExpenses(expenseData.expenses || []);

      if (!project && projectList.length > 0) {
        setProject(projectList[0]._id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Reset expense form
  const resetForm = () => {
    setEditingId(null);
    setExpenseTitle("");
    setCategory("Material");
    setPhase("grey_structure");
    setAmount("");
    setExpenseDate(new Date().toISOString().split("T")[0]);
    setDescription("");
  };

  // Add or update expense
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!project || !expenseTitle.trim() || !phase || Number(amount) <= 0) {
      setError("Please enter all required expense details.");
      return;
    }

    setSaving(true);

    try {
      const expenseData = {
        project,
        expenseTitle,
        category,
        phase,
        amount: Number(amount),
        expenseDate,
        description,
      };

      if (editingId) {
        await updateExpense(editingId, expenseData);
        setMessage("Expense updated successfully!");
      } else {
        await createExpense(expenseData);
        setMessage("Expense recorded successfully!");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Edit expense
  const handleEditExpense = (expense) => {
    setEditingId(expense._id);
    setProject(expense.project?._id || "");
    setExpenseTitle(expense.expenseTitle);
    setCategory(expense.category);
    setPhase(expense.phase || "grey_structure");
    setAmount(String(expense.amount));
    setExpenseDate(
      new Date(expense.expenseDate).toISOString().split("T")[0]
    );
    setDescription(expense.description || "");

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete expense
  const handleDeleteExpense = async (id, title) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${title}"?`
    );

    if (!confirmDelete) return;

    setDeletingId(id);
    setMessage("");
    setError("");

    try {
      await deleteExpense(id);
      setMessage("Expense deleted successfully!");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Currency formatting
  const formatCurrency = (value) =>
    `PKR ${Number(value || 0).toLocaleString("en-PK")}`;

  // Total expenses
  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  // Expense category summary
  const expenseCategories = [
    "Material",
    "Labor",
    "Transportation",
    "Equipment",
    "Other",
  ];

  const categorySummary = expenseCategories.map((item) => {
    const total = expenses
      .filter((expense) => expense.category === item)
      .reduce(
        (sum, expense) => sum + Number(expense.amount || 0),
        0
      );

    return {
      name: item,
      total,
    };
  });

  // Selected project
  const selectedProject = projects.find(
    (item) => item._id === project
  );

  // Selected project expenses
  const projectExpenses = expenses
    .filter((expense) => expense.project?._id === project)
    .reduce(
      (total, expense) => total + Number(expense.amount || 0),
      0
    );

  // Remaining budget
  const remainingBudget = selectedProject
    ? Number(selectedProject.estimatedBudget || 0) - projectExpenses
    : 0;

  return (
    <div className="site-operations">
      <div className="section-heading">
        <div>
          <h2>Site Operations</h2>
          <p>Manage construction site expenses and budgets.</p>
        </div>
      </div>

      {message && <p className="rate-success">{message}</p>}
      {error && <p className="rate-error">{error}</p>}

      {loading ? (
        <p>Loading site operations...</p>
      ) : (
        <>
          {/* Expense Statistics */}
          <div className="site-stats">
            <div className="site-stat-card">
              <span>Total Expenses</span>
              <h3>{formatCurrency(totalExpenses)}</h3>
            </div>

            <div className="site-stat-card">
              <span>Project Budget</span>
              <h3>
                {formatCurrency(selectedProject?.estimatedBudget || 0)}
              </h3>
            </div>

            <div className="site-stat-card">
              <span>Remaining Budget</span>
              <h3 className={remainingBudget < 0 ? "budget-danger" : ""}>
                {formatCurrency(remainingBudget)}
              </h3>
            </div>
          </div>

          {remainingBudget < 0 && selectedProject && (
            <p className="rate-error">
              Warning! Project budget has been exceeded.
            </p>
          )}

          {/* Expense Category Summary */}
          <div className="saved-expenses category-summary-section">
            <h3>Expense Category Summary</h3>
            <p>Total spending by expense category.</p>

            <div className="expense-category-summary">
              {categorySummary.map((item) => (
                <div
                  className="category-summary-card"
                  key={item.name}
                >
                  <span>{item.name}</span>
                  <h3>{formatCurrency(item.total)}</h3>
                </div>
              ))}
            </div>
          </div>

          {/* Add / Edit Expense Form */}
          <form className="expense-form" onSubmit={handleSubmit}>
            <h3>
              {editingId ? "Edit Site Expense" : "Record New Site Expense"}
            </h3>

            <label>Select Project</label>
            <select
              value={project}
              onChange={(e) => setProject(e.target.value)}
              required
            >
              <option value="">Choose Project</option>

              {projects.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.projectName}
                </option>
              ))}
            </select>

            <label>Construction Phase</label>
            <select
              value={phase}
              onChange={(e) => setPhase(e.target.value)}
              required
            >
              {constructionPhases.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <label>Expense Title</label>
            <input
              type="text"
              placeholder="e.g. Cement Purchase"
              value={expenseTitle}
              onChange={(e) => setExpenseTitle(e.target.value)}
              required
            />

            <label>Expense Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>Material</option>
              <option>Labor</option>
              <option>Transportation</option>
              <option>Equipment</option>
              <option>Other</option>
            </select>

            <label>Amount (PKR)</label>
            <input
              type="number"
              min="1"
              placeholder="Enter expense amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />

            <label>Expense Date</label>
            <input
              type="date"
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
              required
            />

            <label>Description</label>
            <textarea
              placeholder="Enter expense details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="3"
            />

            <button type="submit" disabled={saving || projects.length === 0}>
              {saving
                ? "Saving..."
                : editingId
                ? "Update Expense"
                : "Save Site Expense"}
            </button>

            {editingId && (
              <button
                type="button"
                className="view-btn"
                onClick={resetForm}
              >
                Cancel Editing
              </button>
            )}

            {projects.length === 0 && (
              <p>No projects available. Create a project first.</p>
            )}
          </form>

          {/* Recent Expenses Table */}
          <div className="saved-expenses">
            <h3>Recent Site Expenses</h3>

            {expenses.length === 0 ? (
              <p>No expenses recorded yet.</p>
            ) : (
              <div className="expenses-table-wrapper">
                <table className="expenses-table">
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Phase</th>
                      <th>Expense</th>
                      <th>Category</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {expenses.map((expense) => (
                      <tr key={expense._id}>
                        <td>
                          {expense.project?.projectName || "Unknown"}
                        </td>
                        <td>{getPhaseLabel(expense.phase)}</td>
                        <td>{expense.expenseTitle}</td>
                        <td>{expense.category}</td>
                        <td>{formatCurrency(expense.amount)}</td>
                        <td>
                          {new Date(expense.expenseDate).toLocaleDateString()}
                        </td>

                        <td>
                          <div className="project-actions">
                            <button
                              type="button"
                              className="edit-btn"
                              onClick={() => handleEditExpense(expense)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="delete-btn"
                              onClick={() =>
                                handleDeleteExpense(
                                  expense._id,
                                  expense.expenseTitle
                                )
                              }
                              disabled={deletingId === expense._id}
                            >
                              {deletingId === expense._id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default SiteOperations;
