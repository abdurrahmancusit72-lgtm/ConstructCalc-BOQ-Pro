
import { useEffect, useState } from "react";
import { getConstructionRates, saveConstructionRate } from "../services/api";

function ConstructionRates() {
  const [city, setCity] = useState("Peshawar");
  const [quality, setQuality] = useState("Standard");
  const [ratePerSqFt, setRatePerSqFt] = useState("");
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadRates = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getConstructionRates();
      setRates(data.rates || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRates();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!ratePerSqFt || Number(ratePerSqFt) <= 0) {
      setError("Please enter a valid construction rate.");
      return;
    }

    setSaving(true);

    try {
      await saveConstructionRate({
        city,
        quality,
        ratePerSqFt: Number(ratePerSqFt),
      });

      setMessage("Construction rate saved successfully!");
      setRatePerSqFt("");
      await loadRates();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amount) =>
    `PKR ${Number(amount || 0).toLocaleString("en-PK")}`;

  return (
    <div className="construction-rates">
      <div className="section-heading">
        <div>
          <h2>Construction Rates</h2>
          <p>Manage city-wise construction rates.</p>
        </div>
      </div>

      {message && <p className="rate-success">{message}</p>}
      {error && <p className="rate-error">{error}</p>}

      <form className="rate-form" onSubmit={handleSubmit}>
        <h3>Add or Update Construction Rate</h3>

        <label>City</label>
        <select value={city} onChange={(e) => setCity(e.target.value)}>
          <option>Peshawar</option>
          <option>Lahore</option>
          <option>Islamabad</option>
          <option>Karachi</option>
        </select>

        <label>Construction Quality</label>
        <select
          value={quality}
          onChange={(e) => setQuality(e.target.value)}
        >
          <option>Economy</option>
          <option>Standard</option>
          <option>Premium</option>
          <option>Luxury</option>
        </select>

        <label>Rate Per Square Foot (PKR)</label>
        <input
          type="number"
          min="1"
          placeholder="Enter rate, e.g. 3500"
          value={ratePerSqFt}
          onChange={(e) => setRatePerSqFt(e.target.value)}
          required
        />

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Construction Rate"}
        </button>
      </form>

      <div className="saved-rates">
        <h3>Saved Construction Rates</h3>

        {loading ? (
          <p>Loading rates...</p>
        ) : rates.length === 0 ? (
          <p>No construction rates added yet.</p>
        ) : (
          <div className="rates-table-wrapper">
            <table className="rates-table">
              <thead>
                <tr>
                  <th>City</th>
                  <th>Quality</th>
                  <th>Rate / Sq. Ft.</th>
                </tr>
              </thead>

              <tbody>
                {rates.map((rate) => (
                  <tr key={rate._id}>
                    <td>{rate.city}</td>
                    <td>{rate.quality}</td>
                    <td>{formatCurrency(rate.ratePerSqFt)}</td>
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

export default ConstructionRates;
