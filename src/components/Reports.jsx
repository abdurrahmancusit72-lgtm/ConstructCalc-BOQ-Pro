
function Reports({ projects = [] }) {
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

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="reports-page">
      <div className="section-heading">
        <div>
          <h2>Construction Reports</h2>
          <p>Overview of your construction projects and budgets.</p>
        </div>

        <button onClick={handlePrint}>
          Print / Save as PDF
        </button>
      </div>

      <div className="stats">
        <div className="stat-card">
          <p>Total Projects</p>
          <h2>{totalProjects}</h2>
          <small>All registered projects</small>
        </div>

        <div className="stat-card">
          <p>Estimated Budget</p>
          <h2>{formatCurrency(totalBudget)}</h2>
          <small>Combined project budget</small>
        </div>

        <div className="stat-card">
          <p>Active Projects</p>
          <h2>{activeProjects}</h2>
          <small>Currently in progress</small>
        </div>

        <div className="stat-card">
          <p>Completed Projects</p>
          <h2>{completedProjects}</h2>
          <small>Successfully completed</small>
        </div>
      </div>

      <div className="projects">
        <div className="section-heading">
          <div>
            <h2>Project Details Report</h2>
            <p>Detailed list of your construction projects.</p>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="empty-state">
            <h3>No Project Data Available</h3>
            <p>Create a project to view its report here.</p>
          </div>
        ) : (
          <div className="project-table-wrapper">
            <table className="project-table">
              <thead>
                <tr>
                  <th>Project Name</th>
                  <th>City</th>
                  <th>Plot Size</th>
                  <th>Estimated Budget</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {projects.map((project) => (
                  <tr key={project._id}>
                    <td>{project.projectName}</td>
                    <td>{project.city}</td>
                    <td>{project.plotSize}</td>
                    <td>
                      {formatCurrency(project.estimatedBudget)}
                    </td>
                    <td>{project.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;
