
import { useEffect, useState } from "react";
import { getConstructionRates } from "../services/api";

function CostEstimation() {
  const [city, setCity] = useState("Peshawar");
  const [plotSize, setPlotSize] = useState("5 Marla");
  const [coveredArea, setCoveredArea] = useState("");
  const [quality, setQuality] = useState("Standard");

  const [rates, setRates] = useState([]);
  const [rate, setRate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [calculated, setCalculated] = useState(false);

  // Fetch construction rates from MongoDB
  useEffect(() => {
    const loadRates = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getConstructionRates();
        setRates(data.rates || []);
      } catch (err) {
        setError(err.message || "Unable to load construction rates.");
      } finally {
        setLoading(false);
      }
    };

    loadRates();
  }, []);

  // Automatically find rate according to city and quality
  useEffect(() => {
    const matchedRate = rates.find(
      (item) => item.city === city && item.quality === quality
    );

    setRate(matchedRate ? String(matchedRate.ratePerSqFt) : "");
    setCalculated(false);
  }, [city, quality, rates]);

  const totalCost = Number(coveredArea || 0) * Number(rate || 0);

  const formatCurrency = (amount) =>
    `PKR ${Number(amount).toLocaleString("en-PK")}`;

  const handleCalculate = (e) => {
    e.preventDefault();

    if (Number(coveredArea) <= 0) {
      alert("Please enter a valid covered area.");
      return;
    }

    if (!rate || Number(rate) <= 0) {
      alert("No construction rate found for this city and quality. Please add it in Construction Rates first.");
      return;
    }

    setCalculated(true);
  };

  return (
    <div className="cost-estimation">
      <div className="section-heading">
        <div>
          <h2>Construction Cost Estimation</h2>
          <p>Calculate your estimated construction budget.</p>
        </div>
      </div>

      {error && <p className="rate-error">{error}</p>}

      <form className="cost-form" onSubmit={handleCalculate}>
        <h3>Project Details</h3>

        <label>City</label>
        <select
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setCalculated(false);
          }}
        >
          <option>Peshawar</option>
          <option>Lahore</option>
          <option>Islamabad</option>
          <option>Karachi</option>
        </select>

        <label>Plot Size</label>
        <select
          value={plotSize}
          onChange={(e) => {
            setPlotSize(e.target.value);
            setCalculated(false);
          }}
        >
          <option>5 Marla</option>
          <option>7 Marla</option>
          <option>10 Marla</option>
          <option>1 Kanal</option>
          <option>Commercial</option>
        </select>

        <label>Covered Area (Square Feet)</label>
        <input
          type="number"
          min="1"
          placeholder="e.g. 1800"
          value={coveredArea}
          onChange={(e) => {
            setCoveredArea(e.target.value);
            setCalculated(false);
          }}
          required
        />

        <label>Construction Quality</label>
        <select
          value={quality}
          onChange={(e) => {
            setQuality(e.target.value);
            setCalculated(false);
          }}
        >
          <option>Economy</option>
          <option>Standard</option>
          <option>Premium</option>
          <option>Luxury</option>
        </select>

        <label>Construction Rate (PKR per Sq. Ft.)</label>

        <input
          type="text"
          value={
            loading
              ? "Loading rate..."
              : rate
                ? formatCurrency(rate)
                : "Rate not available"
          }
          readOnly
        />

        <p className="rate-note">
          {loading
            ? "Fetching rate from database..."
            : rate
              ? "Rate automatically fetched from your saved Construction Rates."
              : "No rate found. Please add this city and quality rate in Construction Rates."}
        </p>

        <button type="submit" disabled={loading || !rate}>
          Calculate Estimated Cost
        </button>
      </form>

      {calculated && (
        <div className="estimation-result">
          <h3>Estimated Construction Cost</h3>

          <h1>{formatCurrency(totalCost)}</h1>

          <div className="estimation-details">
            <p><strong>City:</strong> {city}</p>
            <p><strong>Plot Size:</strong> {plotSize}</p>
            <p>
              <strong>Covered Area:</strong>{" "}
              {Number(coveredArea).toLocaleString()} Sq. Ft.
            </p>
            <p><strong>Quality:</strong> {quality}</p>
            <p><strong>Rate:</strong> {formatCurrency(rate)} / Sq. Ft.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default CostEstimation;
