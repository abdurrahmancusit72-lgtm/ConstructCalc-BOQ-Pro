
import { useState } from "react";
import { createCompany } from "../services/api";

function CreateCompany({ onCompanyCreated }) {
  const [companyName, setCompanyName] = useState("");
  const [city, setCity] = useState("Peshawar");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await createCompany({ companyName, city });
      onCompanyCreated();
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
          <h2>Create Company Workspace</h2>
          <p>Set up your construction company workspace.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="project-form">
        <label>Company Name</label>
        <input
          type="text"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="Enter company name"
          required
        />

        <label>City</label>
        <select value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="Peshawar">Peshawar</option>
          <option value="Islamabad">Islamabad</option>
          <option value="Lahore">Lahore</option>
          <option value="Karachi">Karachi</option>
        </select>

        {error && <p className="login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Creating Workspace..." : "Create Workspace"}
        </button>
      </form>
    </div>
  );
}

export default CreateCompany;
