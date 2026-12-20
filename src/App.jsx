
import { useEffect, useState } from "react";
import "./App.css";

import Login from "./components/Login";
import CreateCompany from "./components/CreateCompany";
import CreateProject from "./components/CreateProject";
import EditProject from "./components/EditProject";
import BOQManagement from "./components/BOQManagement";
import CostEstimation from "./components/CostEstimation";
import ConstructionRates from "./components/ConstructionRates";
import MaterialRates from "./components/MaterialRates";
import RateHistory from "./components/RateHistory";
import SiteOperations from "./components/SiteOperations";
import TeamManagement from "./components/TeamManagement";
import VariationOrders from "./components/VariationOrders";
import SubcontractorLedger from "./components/SubcontractorLedger";
import MilestoneBilling from "./components/MilestoneBilling";
import ClientApprovalPortal from "./components/ClientApprovalPortal";
import Reports from "./components/Reports";
import Settings from "./components/Settings";

import {
  getProjects,
  deleteProject,
  updateProject,
  getMyCompany,
} from "./services/api";

function App() {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      return null;
    }
  });

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [hasCompany, setHasCompany] = useState(null);
  const [checkingCompany, setCheckingCompany] = useState(false);

  const handleLogin = (loggedInUser) => {
    setHasCompany(null);
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setProjects([]);
    setHasCompany(null);
    setShowCreateProject(false);
    setEditingProject(null);
    setActivePage("dashboard");
  };

  const fetchProjects = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getProjects();
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message);

      if (
        err.message.toLowerCase().includes("token") ||
        err.message.toLowerCase().includes("authorized")
      ) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleProjectCreated = async () => {
    setShowCreateProject(false);
    await fetchProjects();
  };

  const handleProjectUpdated = async () => {
    setEditingProject(null);
    await fetchProjects();
  };

  const handleDeleteProject = async (id, projectName) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${projectName}"?`
    );

    if (!confirmDelete) return;

    setDeletingId(id);
    setError("");

    try {
      await deleteProject(id);
      await fetchProjects();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    if (user.role !== "builder_admin") return;

    setError("");

    try {
      await updateProject(id, { status: newStatus });
      await fetchProjects();
    } catch (err) {
      setError(err.message);
    }
  };

  const openPage = (page) => {
    setActivePage(page);
    setShowCreateProject(false);
    setEditingProject(null);
  };

  useEffect(() => {
    if (!user) return;

    if (user.role !== "builder_admin") {
      setHasCompany(true);
      fetchProjects();
      return;
    }

    const checkCompany = async () => {
      setCheckingCompany(true);
      setError("");

      try {
        await getMyCompany();
        setHasCompany(true);
        await fetchProjects();
      } catch (err) {
        const message = err.message.toLowerCase();

        if (
          message.includes("not found") ||
          message.includes("no company")
        ) {
          setHasCompany(false);
        } else {
          setError(err.message);
        }
      } finally {
        setCheckingCompany(false);
      }
    };

    checkCompany();
  }, [user]);

  const handleCompanyCreated = async () => {
    try {
      await getMyCompany();
      setHasCompany(true);
      setError("");
      await fetchProjects();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  if (user.role === "builder_admin" && checkingCompany) {
    return (
      <div className="empty-state">
        <h3>Checking Company Workspace...</h3>
        <p>Please wait.</p>
      </div>
    );
  }

  if (user.role === "builder_admin" && hasCompany === false) {
    return (
      <CreateCompany onCompanyCreated={handleCompanyCreated} />
    );
  }

  const totalProjects = projects.length;

  const totalBudget = projects.reduce(
    (total, project) =>
      total + Number(project.estimatedBudget || 0),
    0
  );

  const activeProjects = projects.filter(
    (project) => project.status === "in_progress"
  ).length;

  const completedProjects = projects.filter(
    (project) => project.status === "completed"
  ).length;

  const formatCurrency = (amount) =>
    `PKR ${Number(amount).toLocaleString("en-PK")}`;

  const pageTitle =
    activePage === "boq"
      ? "BOQ Management"
      : activePage === "estimation"
      ? "Cost Estimation"
      : activePage === "rates"
      ? "Construction Rates"
      : activePage === "material-rates"
      ? "Material Rates Directory"
      : activePage === "rate-history"
      ? "Rate Update History"
      : activePage === "operations"
      ? "Site Operations"
      : activePage === "variations"
      ? "Variation / Change Orders"
      : activePage === "subcontractors"
      ? "Subcontractor & Labor Ledger"
      : activePage === "billing"
      ? "Milestone Billing & Tax Engine"
      : activePage === "client-portal"
      ? "Client Approval Portal"
      : activePage === "team"
      ? "Team Management"
      : activePage === "reports"
      ? "Construction Reports"
      : activePage === "settings"
      ? "Account Settings"
      : "Dashboard Overview";

  const pageDescription =
    activePage === "boq"
      ? "Manage your project Bill of Quantities."
      : activePage === "estimation"
      ? "Calculate your estimated construction budget."
      : activePage === "rates"
      ? "Manage city-wise construction rates."
      : activePage === "material-rates"
      ? "Manage city-wise material, labor and equipment rates."
      : activePage === "rate-history"
      ? "Track previous material and labour rate changes."
      : activePage === "operations"
      ? "Manage construction site expenses and budgets."
      : activePage === "variations"
      ? "Manage additional client work and variation order approvals."
      : activePage === "subcontractors"
      ? "Track thekedar contracts, work completion and peshgi payments."
      : activePage === "billing"
      ? "Calculate milestone payments, contractor retention and applicable taxes."
      : activePage === "client-portal"
      ? "View engineer-verified milestone photos, blueprints and client approvals."
      : activePage === "team"
      ? "Manage your company team and member roles."
      : activePage === "reports"
      ? "Project summaries, budgets and project status reports."
      : activePage === "settings"
      ? "Manage your profile, company information and account preferences."
      : "Welcome back! Here's your construction overview.";

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>
          Construct<span>Calc</span>
        </h2>

        <p className="tagline">CONSTRUCTION MANAGEMENT</p>

        <nav>
          <a
            href="#dashboard"
            className={activePage === "dashboard" ? "active" : ""}
            onClick={() => openPage("dashboard")}
          >
            Dashboard
          </a>

          <a href="#projects" onClick={() => openPage("dashboard")}>
            Projects
          </a>

          <a
            href="#boq"
            className={activePage === "boq" ? "active" : ""}
            onClick={() => openPage("boq")}
          >
            BOQ Management
          </a>

          <a
            href="#estimation"
            className={activePage === "estimation" ? "active" : ""}
            onClick={() => openPage("estimation")}
          >
            Cost Estimation
          </a>

          <a
            href="#rates"
            className={activePage === "rates" ? "active" : ""}
            onClick={() => openPage("rates")}
          >
            Construction Rates
          </a>

          <a
            href="#material-rates"
            className={activePage === "material-rates" ? "active" : ""}
            onClick={() => openPage("material-rates")}
          >
            Material Rates
          </a>

          <a
            href="#rate-history"
            className={activePage === "rate-history" ? "active" : ""}
            onClick={() => openPage("rate-history")}
          >
            Rate History
          </a>

          <a
            href="#operations"
            className={activePage === "operations" ? "active" : ""}
            onClick={() => openPage("operations")}
          >
            Site Operations
          </a>

          <a
            href="#variations"
            className={activePage === "variations" ? "active" : ""}
            onClick={() => openPage("variations")}
          >
            Variation / Change Order
          </a>

          <a
            href="#subcontractors"
            className={activePage === "subcontractors" ? "active" : ""}
            onClick={() => openPage("subcontractors")}
          >
            Subcontractor & Labor Ledger
          </a>

          <a
            href="#billing"
            className={activePage === "billing" ? "active" : ""}
            onClick={() => openPage("billing")}
          >
            Milestone Billing & Tax
          </a>

          <a
            href="#client-portal"
            className={activePage === "client-portal" ? "active" : ""}
            onClick={() => openPage("client-portal")}
          >
            Client Approval Portal
          </a>

          {user.role === "builder_admin" && (
            <a
              href="#team"
              className={activePage === "team" ? "active" : ""}
              onClick={() => openPage("team")}
            >
              Team Management
            </a>
          )}

          <a
            href="#reports"
            className={activePage === "reports" ? "active" : ""}
            onClick={() => openPage("reports")}
          >
            Reports
          </a>

          <a
            href="#settings"
            className={activePage === "settings" ? "active" : ""}
            onClick={() => openPage("settings")}
          >
            Settings
          </a>
        </nav>

        <div className="sidebar-bottom">
          <p>ConstructCalc & BOQ Pro</p>
          <small>Version 1.0.0</small>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h2>{pageTitle}</h2>
            <p>{pageDescription}</p>
          </div>

          <div className="admin">
            <span>
              {user.name} ({user.role})
            </span>
            <button onClick={handleLogout}>Logout</button>
          </div>
        </header>

        {activePage === "boq" ? (
          <section id="boq">
            <BOQManagement />
          </section>
        ) : activePage === "estimation" ? (
          <section id="estimation">
            <CostEstimation />
          </section>
        ) : activePage === "rates" ? (
          <section id="rates">
            <ConstructionRates />
          </section>
        ) : activePage === "material-rates" ? (
          <section id="material-rates">
            <MaterialRates />
          </section>
        ) : activePage === "rate-history" ? (
          <section id="rate-history">
            <RateHistory />
          </section>
        ) : activePage === "operations" ? (
          <section id="operations">
            <SiteOperations />
          </section>
        ) : activePage === "variations" ? (
          <section id="variations">
            <VariationOrders />
          </section>
        ) : activePage === "subcontractors" ? (
          <section id="subcontractors">
            <SubcontractorLedger />
          </section>
        ) : activePage === "billing" ? (
          <section id="billing">
            <MilestoneBilling />
          </section>
        ) : activePage === "client-portal" ? (
          <section id="client-portal">
            <ClientApprovalPortal />
          </section>
        ) : activePage === "team" &&
          user.role === "builder_admin" ? (
          <section id="team">
            <TeamManagement />
          </section>
        ) : activePage === "reports" ? (
          <section id="reports">
            <Reports projects={projects} />
          </section>
        ) : activePage === "settings" ? (
          <section id="settings">
            <Settings />
          </section>
        ) : (
          <>
            <section className="welcome">
              <div>
                <h1>Welcome to ConstructCalc</h1>
                <p>
                  Manage your construction projects with confidence.
                </p>
              </div>

              {user.role === "builder_admin" && (
                <button
                  onClick={() => {
                    setEditingProject(null);
                    setShowCreateProject(true);
                  }}
                >
                  + New Project
                </button>
              )}
            </section>

            {error && (
              <div className="login-error">{error}</div>
            )}

            <section className="stats">
              <div className="stat-card">
                <p>Total Projects</p>
                <h2>{loading ? "..." : totalProjects}</h2>
                <small>Projects created</small>
              </div>

              <div className="stat-card">
                <p>Estimated Budget</p>
                <h2>
                  {loading ? "..." : formatCurrency(totalBudget)}
                </h2>
                <small>Total project budget</small>
              </div>

              <div className="stat-card">
                <p>Active Projects</p>
                <h2>{loading ? "..." : activeProjects}</h2>
                <small>Currently in progress</small>
              </div>

              <div className="stat-card">
                <p>Completed Projects</p>
                <h2>{loading ? "..." : completedProjects}</h2>
                <small>Successfully completed</small>
              </div>
            </section>

            <section className="projects" id="projects">
              {showCreateProject &&
              user.role === "builder_admin" ? (
                <CreateProject
                  onProjectCreated={handleProjectCreated}
                  onCancel={() => setShowCreateProject(false)}
                />
              ) : editingProject &&
                user.role === "builder_admin" ? (
                <EditProject
                  project={editingProject}
                  onProjectUpdated={handleProjectUpdated}
                  onCancel={() => setEditingProject(null)}
                />
              ) : (
                <>
                  <div className="section-heading">
                    <div>
                      <h2>Recent Projects</h2>
                      <p>Your latest construction projects</p>
                    </div>

                    <button
                      className="view-btn"
                      onClick={fetchProjects}
                    >
                      Refresh
                    </button>
                  </div>

                  {loading ? (
                    <div className="empty-state">
                      <h3>Loading Projects...</h3>
                      <p>
                        Please wait while we fetch your project data.
                      </p>
                    </div>
                  ) : projects.length === 0 ? (
                    <div className="empty-state">
                      <h3>No projects available</h3>
                      <p>
                        Your projects will appear here when created.
                      </p>
                    </div>
                  ) : (
                    <div className="project-table-wrapper">
                      <table className="project-table">
                        <thead>
                          <tr>
                            <th>Project Name</th>
                            <th>City</th>
                            <th>Plot Size</th>
                            <th>Budget</th>
                            <th>Status</th>
                            {user.role === "builder_admin" && (
                              <th>Actions</th>
                            )}
                          </tr>
                        </thead>

                        <tbody>
                          {projects.slice(0, 10).map((project) => (
                            <tr key={project._id}>
                              <td>{project.projectName}</td>
                              <td>{project.city}</td>
                              <td>{project.plotSize}</td>
                              <td>
                                {formatCurrency(project.estimatedBudget)}
                              </td>

                              <td>
                                {user.role === "builder_admin" ? (
                                  <select
                                    className="status-select"
                                    value={project.status}
                                    onChange={(e) =>
                                      handleStatusChange(
                                        project._id,
                                        e.target.value
                                      )
                                    }
                                  >
                                    <option value="planning">Planning</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                    <option value="on_hold">On Hold</option>
                                  </select>
                                ) : (
                                  project.status
                                )}
                              </td>

                              {user.role === "builder_admin" && (
                                <td>
                                  <div className="project-actions">
                                    <button
                                      className="edit-btn"
                                      onClick={() => {
                                        setShowCreateProject(false);
                                        setEditingProject(project);
                                      }}
                                    >
                                      Edit
                                    </button>

                                    <button
                                      className="delete-btn"
                                      onClick={() =>
                                        handleDeleteProject(
                                          project._id,
                                          project.projectName
                                        )
                                      }
                                      disabled={deletingId === project._id}
                                    >
                                      {deletingId === project._id
                                        ? "Deleting..."
                                        : "Delete"}
                                    </button>
                                  </div>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
