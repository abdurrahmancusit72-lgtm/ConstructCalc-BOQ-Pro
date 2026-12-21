
import { useEffect, useState } from "react";
import {
  getMaterialRates,
  createMaterialRate,
  updateMaterialRate,
  deleteMaterialRate,
} from "../services/api";

function MaterialRates() {
  const initialForm = {
    itemName: "",
    category: "Material",
    city: "Peshawar",
    unit: "Bag",
    rate: "",
    quality: "Standard",
    skillLevel: "Skilled",
  };

  const initialFilters = {
    search: "",
    category: "",
    city: "",
    quality: "",
  };

  const [rates, setRates] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const loadRates = async (activeFilters = {}) => {
    try {
      setLoading(true);
      setError("");

      const response = await getMaterialRates(activeFilters);
      setRates(response.rates || []);
    } catch (err) {
      setError(err.message || "Failed to load rates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRates();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSearch = () => {
    const activeFilters = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value !== "")
    );

    loadRates(activeFilters);
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
    loadRates();
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const rateData = {
        ...form,
        rate: Number(form.rate),
      };

      if (form.category !== "Labor") {
        delete rateData.skillLevel;
      }

      if (editingId) {
        await updateMaterialRate(editingId, rateData);
        setMessage("Rate updated successfully!");
      } else {
        await createMaterialRate(rateData);
        setMessage("Rate added successfully!");
      }

      resetForm();

      const activeFilters = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== "")
      );

      await loadRates(activeFilters);
    } catch (err) {
      setError(err.message || "Failed to save rate.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (rate) => {
    setForm({
      itemName: rate.itemName || "",
      category: rate.category || "Material",
      city: rate.city || "Peshawar",
      unit: rate.unit || "Bag",
      rate: rate.rate ?? "",
      quality: rate.quality || "Standard",
      skillLevel: rate.skillLevel || "Skilled",
    });

    setEditingId(rate._id);
    setMessage("");
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this rate?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await deleteMaterialRate(id);
      setMessage("Rate deleted successfully!");

      const activeFilters = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== "")
      );

      await loadRates(activeFilters);
    } catch (err) {
      setError(err.message || "Failed to delete rate.");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2>Material & Labour Rates</h2>
          <p>Manage and search city-wise construction rates.</p>
        </div>

        <button type="button" onClick={() => loadRates()}>
          Refresh Rates
        </button>
      </div>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      {/* SEARCH AND FILTER SECTION */}
      <div className="form-card">
        <h3>Search & Filter Rates</h3>

        <div className="form-grid">
          <div>
            <label>Search Item</label>
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search cement, mason..."
            />
          </div>

          <div>
            <label>Category</label>
            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
            >
              <option value="">All Categories</option>
              <option value="Material">Material</option>
              <option value="Labor">Labor</option>
              <option value="Equipment">Equipment</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label>City</label>
            <select
              name="city"
              value={filters.city}
              onChange={handleFilterChange}
            >
              <option value="">All Cities</option>
              <option value="Peshawar">Peshawar</option>
              <option value="Lahore">Lahore</option>
              <option value="Islamabad">Islamabad</option>
              <option value="Karachi">Karachi</option>
            </select>
          </div>

          <div>
            <label>Quality</label>
            <select
              name="quality"
              value={filters.quality}
              onChange={handleFilterChange}
            >
              <option value="">All Qualities</option>
              <option value="Economy">Economy</option>
              <option value="Standard">Standard</option>
              <option value="Premium">Premium</option>
              <option value="Luxury">Luxury</option>
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" onClick={handleSearch}>
            Search Rates
          </button>

          <button type="button" onClick={handleResetFilters}>
            Reset Filters
          </button>
        </div>
      </div>

      {/* ADD AND EDIT RATE FORM */}
      <div className="form-card">
        <h3>{editingId ? "Edit Rate" : "Add New Rate"}</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div>
              <label>Item / Labour Name</label>
              <input
                type="text"
                name="itemName"
                value={form.itemName}
                onChange={handleChange}
                placeholder="Cement, Mason, Electrician"
                required
              />
            </div>

            <div>
              <label>Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option value="Material">Material</option>
                <option value="Labor">Labor</option>
                <option value="Equipment">Equipment</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {form.category === "Labor" && (
              <div>
                <label>Skill Level</label>
                <select
                  name="skillLevel"
                  value={form.skillLevel}
                  onChange={handleChange}
                  required
                >
                  <option value="Unskilled">Unskilled</option>
                  <option value="Semi-Skilled">Semi-Skilled</option>
                  <option value="Skilled">Skilled</option>
                  <option value="Highly Skilled">Highly Skilled</option>
                </select>
              </div>
            )}

            <div>
              <label>City</label>
              <select
                name="city"
                value={form.city}
                onChange={handleChange}
              >
                <option value="Peshawar">Peshawar</option>
                <option value="Lahore">Lahore</option>
                <option value="Islamabad">Islamabad</option>
                <option value="Karachi">Karachi</option>
              </select>
            </div>

            <div>
              <label>Unit</label>
              <select
                name="unit"
                value={form.unit}
                onChange={handleChange}
              >
                <option value="Bag">Bag</option>
                <option value="Kg">Kg</option>
                <option value="Ton">Ton</option>
                <option value="CFT">CFT</option>
                <option value="SFT">SFT</option>
                <option value="RFT">RFT</option>
                <option value="Nos">Nos</option>
                <option value="Day">Day</option>
                <option value="Lump Sum">Lump Sum</option>
              </select>
            </div>

            <div>
              <label>Rate (PKR)</label>
              <input
                type="number"
                name="rate"
                value={form.rate}
                onChange={handleChange}
                min="0"
                placeholder="Enter rate"
                required
              />
            </div>

            <div>
              <label>Quality</label>
              <select
                name="quality"
                value={form.quality}
                onChange={handleChange}
              >
                <option value="Economy">Economy</option>
                <option value="Standard">Standard</option>
                <option value="Premium">Premium</option>
                <option value="Luxury">Luxury</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                ? "Update Rate"
                : "Add Rate"}
            </button>

            {editingId && (
              <button type="button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* RATES TABLE */}
      <div className="table-card">
        <h3>Saved Material & Labour Rates ({rates.length})</h3>

        {loading ? (
          <p>Loading rates...</p>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Skill Level</th>
                  <th>City</th>
                  <th>Unit</th>
                  <th>Rate (PKR)</th>
                  <th>Quality</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {rates.length === 0 ? (
                  <tr>
                    <td colSpan="8">No matching rates found.</td>
                  </tr>
                ) : (
                  rates.map((rate) => (
                    <tr key={rate._id}>
                      <td>{rate.itemName}</td>
                      <td>{rate.category}</td>
                      <td>
                        {rate.category === "Labor"
                          ? rate.skillLevel || "—"
                          : "—"}
                      </td>
                      <td>{rate.city}</td>
                      <td>{rate.unit}</td>
                      <td>
                        {Number(rate.rate).toLocaleString("en-PK")}
                      </td>
                      <td>{rate.quality}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleEdit(rate)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(rate._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default MaterialRates;
