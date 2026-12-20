
import { useState } from "react";
import { updateProject } from "../services/api";

function EditProject({ project, onProjectUpdated, onCancel }) {
  const [formData, setFormData] = useState({
    projectName: project.projectName || "",
    location: project.location || "",
    city: project.city || "Peshawar",
    plotSize: project.plotSize || "5 Marla",
    coveredArea: project.coveredArea ?? "",
    floorCount: project.floorCount ?? 1,
    finishTier: project.finishTier || "Standard Turnkey",
    wastageBuffer: project.wastageBuffer ?? 5,
    concreteMixRatio: project.concreteMixRatio || "1:2:4",
    estimatedBudget: project.estimatedBudget ?? "",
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
      const updatedData = {
        ...formData,
        coveredArea: Number(formData.coveredArea || 0),
        floorCount: Number(formData.floorCount),
        wastageBuffer: Number(formData.wastageBuffer),
        estimatedBudget: Number(formData.estimatedBudget),
      };

      await updateProject(project._id, updatedData);
      await onProjectUpdated();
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
          <h2>Edit Project</h2>
          <p>Update project details and Smart BOQ configuration.</p>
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
          value={formData.projectName}
          onChange={handleChange}
          required
        />

        <label>Project Location</label>
        <input
          type="text"
          name="location"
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
          min="0"
          value={formData.coveredArea}
          onChange={handleChange}
        />

        <label>Number of Floors</label>
        <select
          name="floorCount"
          value={formData.floorCount}
          onChange={handleChange}
        >
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((floor) => (
            <option key={floor} value={floor}>
              {floor} {floor === 1 ? "Floor" : "Floors"}
            </option>
          ))}
        </select>

        <label>Finish Tier</label>
        <select
          name="finishTier"
          value={formData.finishTier}
          onChange={handleChange}
        >
          <option value="Grey Structure Only">Grey Structure Only</option>
          <option value="Standard Turnkey">Standard Turnkey</option>
          <option value="Luxury Turnkey">Luxury Turnkey</option>
        </select>

        <label>Material Wastage Buffer (%)</label>
        <input
          type="number"
          name="wastageBuffer"
          min="0"
          max="20"
          value={formData.wastageBuffer}
          onChange={handleChange}
          required
        />

        <label>Concrete Mix Ratio</label>
        <select
          name="concreteMixRatio"
          value={formData.concreteMixRatio}
          onChange={handleChange}
        >
          <option value="1:4:8">1:4:8</option>
          <option value="1:2:4">1:2:4</option>
          <option value="1:1.5:3">1:1.5:3</option>
        </select>

        <label>Estimated Budget (PKR)</label>
        <input
          type="number"
          name="estimatedBudget"
          min="0"
          value={formData.estimatedBudget}
          onChange={handleChange}
          required
        />

        {error && <p className="login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Updating Project..." : "Update Project"}
        </button>
      </form>
    </div>
  );
}

export default EditProject;
