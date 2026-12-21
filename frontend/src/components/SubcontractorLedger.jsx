
import { useState } from "react";

function SubcontractorLedger() {
  const [contracts, setContracts] = useState([]);

  const [trade, setTrade] = useState("Mason");
  const [contractValue, setContractValue] = useState("");
  const [completion, setCompletion] = useState("");
  const [peshgi, setPeshgi] = useState("");

  const trades = [
    "Mason",
    "Plumber",
    "Electrician",
    "Tile Setter",
    "Carpenter",
  ];

  const addContract = (e) => {
    e.preventDefault();

    const value = Number(contractValue);
    const percentage = Number(completion);
    const advance = Number(peshgi);

    if (
      !contractValue ||
      completion === "" ||
      peshgi === "" ||
      value <= 0 ||
      percentage < 0 ||
      percentage > 100 ||
      advance < 0
    ) {
      alert("Please enter valid contract details.");
      return;
    }

    const earnedValue = (value * percentage) / 100;
    const balance = earnedValue - advance;

    const newContract = {
      id: Date.now(),
      trade,
      contractValue: value,
      completion: percentage,
      peshgi: advance,
      earnedValue,
      balance,
    };

    setContracts((prev) => [...prev, newContract]);

    setContractValue("");
    setCompletion("");
    setPeshgi("");
  };

  const formatPKR = (amount) =>
    `PKR ${amount.toLocaleString("en-PK")}`;

  return (
    <div style={{ color: "#e2e8f0" }}>
      <div style={{ marginBottom: "25px" }}>
        <h2 style={{ fontSize: "24px", marginBottom: "8px" }}>
          Subcontractor & Labor Thekedar Ledger
        </h2>

        <p style={{ color: "#94a3b8" }}>
          Track trade contracts, physical work completion and cash advances.
        </p>
      </div>

      <div
        style={{
          background: "#111c32",
          padding: "24px",
          borderRadius: "12px",
          border: "1px solid #263653",
          marginBottom: "25px",
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: "20px" }}>
          Add Thekedar Contract
        </h3>

        <form onSubmit={addContract}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "18px",
            }}
          >
            <div>
              <label>Trade</label>
              <select
                value={trade}
                onChange={(e) => setTrade(e.target.value)}
                style={inputStyle}
              >
                {trades.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Contract Value (PKR)</label>
              <input
                type="number"
                min="1"
                value={contractValue}
                onChange={(e) => setContractValue(e.target.value)}
                placeholder="Enter contract value"
                style={inputStyle}
                required
              />
            </div>

            <div>
              <label>Work Completion (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={completion}
                onChange={(e) => setCompletion(e.target.value)}
                placeholder="0 - 100"
                style={inputStyle}
                required
              />
            </div>

            <div>
              <label>Peshgi Paid (PKR)</label>
              <input
                type="number"
                min="0"
                value={peshgi}
                onChange={(e) => setPeshgi(e.target.value)}
                placeholder="Enter advance paid"
                style={inputStyle}
                required
              />
            </div>
          </div>

          <button type="submit" style={buttonStyle}>
            Add Thekedar
          </button>
        </form>
      </div>

      <div
        style={{
          background: "#111c32",
          border: "1px solid #263653",
          borderRadius: "12px",
          padding: "24px",
          overflowX: "auto",
        }}
      >
        <h3 style={{ marginTop: 0 }}>Thekedar Ledger</h3>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            minWidth: "850px",
          }}
        >
          <thead>
            <tr style={{ color: "#94a3b8", textAlign: "left" }}>
              {[
                "Trade",
                "Contract Value",
                "Work Done",
                "Earned Value",
                "Peshgi Paid",
                "Net Balance",
                "Account Status",
              ].map((heading) => (
                <th key={heading} style={cellStyle}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {contracts.length === 0 ? (
              <tr>
                <td
                  colSpan="7"
                  style={{
                    ...cellStyle,
                    textAlign: "center",
                    color: "#94a3b8",
                  }}
                >
                  No thekedar contracts added yet.
                </td>
              </tr>
            ) : (
              contracts.map((item) => (
                <tr key={item.id}>
                  <td style={cellStyle}>{item.trade}</td>
                  <td style={cellStyle}>
                    {formatPKR(item.contractValue)}
                  </td>
                  <td style={cellStyle}>{item.completion}%</td>
                  <td style={cellStyle}>
                    {formatPKR(item.earnedValue)}
                  </td>
                  <td style={cellStyle}>
                    {formatPKR(item.peshgi)}
                  </td>
                  <td
                    style={{
                      ...cellStyle,
                      color: item.balance < 0 ? "#f87171" : "#4ade80",
                      fontWeight: "bold",
                    }}
                  >
                    {formatPKR(item.balance)}
                  </td>
                  <td style={cellStyle}>
                    {item.balance < 0 ? (
                      <span style={alertStyle}>Overdrawn</span>
                    ) : (
                      <span style={normalStyle}>Within Limit</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  marginTop: "8px",
  padding: "12px",
  background: "#0b1425",
  color: "#e2e8f0",
  border: "1px solid #334155",
  borderRadius: "7px",
  outline: "none",
};

const buttonStyle = {
  marginTop: "20px",
  padding: "12px 22px",
  background: "#2563eb",
  color: "white",
  border: "none",
  borderRadius: "7px",
  cursor: "pointer",
  fontWeight: "bold",
};

const cellStyle = {
  padding: "14px 12px",
  borderBottom: "1px solid #263653",
  whiteSpace: "nowrap",
};

const alertStyle = {
  color: "#f87171",
  background: "#451a1a",
  padding: "6px 10px",
  borderRadius: "5px",
};

const normalStyle = {
  color: "#4ade80",
  background: "#123524",
  padding: "6px 10px",
  borderRadius: "5px",
};

export default SubcontractorLedger;
