
import { useState } from "react";
import { createProject } from "../services/api";

function CreateProject({ onProjectCreated, onCancel }) {
  const [formData, setFormData] = useState({
    projectName: "",
    location: "",
    city: "Peshawar",
    plotSize: "5 Marla",
    coveredArea: "",
    estimatedBudget: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const projectData = {
        ...formData,
        coveredArea: Number(formData.coveredArea || 0),
        estimatedBudget: Number(formData.estimatedBudget),
      };

      await createProject(projectData);
      onProjectCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-project">
      <div className="section-heading">
        <div>
          <h2>Create New Project</h2>
          <p>Enter your construction project details.</p>
        </div>

        <button type="button" className="view-btn" onClick={onCancel}>
          Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} className="project-form">
        <label>Project Name</label>
        <input
          type="text"
          name="projectName"
          placeholder="e.g. My New House"
          value={formData.projectName}
          onChange={handleChange}
          required
        />

        <label>Project Location</label>
        <input
          type="text"
          name="location"
          placeholder="Enter project location"
          value={formData.location}
          onChange={handleChange}
          required
        />

        <label>City</label>
        <select name="city" value={formData.city} onChange={handleChange}>
          <option value="Peshawar">Peshawar</option>
          <option value="Islamabad">Islamabad</option>
          <option value="Lahore">Lahore</option>
          <option value="Karachi">Karachi</option>
        </select>

        <label>Plot Size</label>
        <select
          name="plotSize"
          value={formData.plotSize}
          onChange={handleChange}
        >
          <option value="5 Marla">5 Marla</option>
          <option value="7 Marla">7 Marla</option>
          <option value="10 Marla">10 Marla</option>
          <option value="1 Kanal">1 Kanal</option>
          <option value="Commercial">Commercial</option>
        </select>

        <label>Covered Area (Square Feet)</label>
        <input
          type="number"
          name="coveredArea"
          placeholder="Enter covered area"
          min="0"
          value={formData.coveredArea}
          onChange={handleChange}
        />

        <label>Estimated Budget (PKR)</label>
        <input
          type="number"
          name="estimatedBudget"
          placeholder="e.g. 15000000"
          min="0"
          value={formData.estimatedBudget}
          onChange={handleChange}
          required
        />

        {error && <p className="login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Saving Project..." : "Save Project"}
        </button>
      </form>
    </div>
  );
}

export default CreateProject;
