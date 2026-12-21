
import { useEffect, useState } from "react";
import { getRateHistory } from "../services/api";

function RateHistory() {
  const [history, setHistory] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    city: "",
    category: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadHistory = async (activeFilters = filters) => {
    try {
      setLoading(true);
      setError("");

      const response = await getRateHistory(activeFilters);
      setHistory(response.history || []);
    } catch (err) {
      setError(err.message || "Failed to load rate history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory({});
  }, []);

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = () => {
    const activeFilters = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value !== "")
    );

    loadHistory(activeFilters);
  };

  const handleReset = () => {
    const emptyFilters = {
      search: "",
      city: "",
      category: "",
    };

    setFilters(emptyFilters);
    loadHistory({});
  };

  return (
    <div className="page-container">
      <h2>Rate Update History</h2>
      <p>Track previous material and labour rate changes.</p>

      <div className="form-card">
        <div className="form-grid">
          <input
            type="text"
            name="search"
            placeholder="Search item name..."
            value={filters.search}
            onChange={handleChange}
          />

          <select
            name="city"
            value={filters.city}
            onChange={handleChange}
          >
            <option value="">All Cities</option>
            <option value="Peshawar">Peshawar</option>
            <option value="Lahore">Lahore</option>
            <option value="Islamabad">Islamabad</option>
            <option value="Karachi">Karachi</option>
          </select>

          <select
            name="category"
            value={filters.category}
            onChange={handleChange}
          >
            <option value="">All Categories</option>
            <option value="Material">Material</option>
            <option value="Labor">Labor</option>
            <option value="Equipment">Equipment</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="button-group">
          <button onClick={handleSearch}>Search History</button>
          <button onClick={handleReset}>Reset</button>
        </div>
      </div>

      {loading && <p>Loading rate history...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Category</th>
                <th>City</th>
                <th>Old Rate</th>
                <th>New Rate</th>
                <th>Changed By</th>
                <th>Changed At</th>
              </tr>
            </thead>

            <tbody>
              {history.length > 0 ? (
                history.map((item) => (
                  <tr key={item._id}>
                    <td>{item.itemName}</td>
                    <td>{item.category}</td>
                    <td>{item.city}</td>
                    <td>{item.oldRate}</td>
                    <td>{item.newRate}</td>
                    <td>{item.changedBy?.name || "Unknown"}</td>
                    <td>
                      {item.changedAt
                        ? new Date(item.changedAt).toLocaleString()
                        : "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">No rate history found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default RateHistory;
