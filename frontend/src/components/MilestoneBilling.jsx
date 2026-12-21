
import { useState } from "react";

function MilestoneBilling() {
  const [contractValue, setContractValue] = useState("");
  const [includeFBR, setIncludeFBR] = useState(false);
  const [includeProvincialTax, setIncludeProvincialTax] = useState(false);

  const stages = [
    { name: "Stage 1", percentage: 15 },
    { name: "Stage 2", percentage: 25 },
    { name: "Stage 3", percentage: 20 },
    { name: "Stage 4", percentage: 20 },
    { name: "Stage 5", percentage: 20 },
  ];

  const amount = Number(contractValue) || 0;

  const retentionTotal = amount * 0.05;
  const fbrTotal = includeFBR ? amount * 0.045 : 0;
  const provincialTotal = includeProvincialTax ? amount * 0.05 : 0;
  const totalDeductions = retentionTotal + fbrTotal + provincialTotal;
  const totalPayable = amount - totalDeductions;

  const formatPKR = (value) =>
    `Rs. ${value.toLocaleString("en-PK", {
      maximumFractionDigits: 2,
    })}`;

  const styles = {
    container: {
      color: "#e5e7eb",
      width: "100%",
    },
    card: {
      background: "#111c32",
      border: "1px solid #263653",
      borderRadius: "12px",
      padding: "20px",
      marginBottom: "20px",
    },
    heading: {
      color: "#ffffff",
      fontSize: "20px",
      marginBottom: "16px",
    },
    input: {
      width: "100%",
      padding: "12px",
      background: "#0b1426",
      color: "#ffffff",
      border: "1px solid #344563",
      borderRadius: "7px",
      marginTop: "8px",
      boxSizing: "border-box",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      minWidth: "600px",
    },
    cell: {
      padding: "13px",
      borderBottom: "1px solid #263653",
      textAlign: "left",
    },
    checkbox: {
      marginRight: "10px",
      accentColor: "#3b82f6",
    },
    summaryValue: {
      color: "#60a5fa",
      fontWeight: "bold",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.heading}>Milestone Billing & Tax Engine</h2>

        <label>
          Adjusted Contract Value (PKR)
          <input
            type="number"
            min="0"
            value={contractValue}
            onChange={(e) => setContractValue(e.target.value)}
            placeholder="Enter adjusted contract value"
            style={styles.input}
          />
        </label>
      </div>

      <div style={styles.card}>
        <h3 style={styles.heading}>Payment Stage Schedule</h3>

        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.cell}>Payment Stage</th>
                <th style={styles.cell}>Percentage</th>
                <th style={styles.cell}>Stage Amount</th>
                <th style={styles.cell}>Retention (5%)</th>
                <th style={styles.cell}>Net Amount</th>
              </tr>
            </thead>

            <tbody>
              {stages.map((stage) => {
                const stageAmount = amount * stage.percentage / 100;
                const retention = stageAmount * 0.05;
                const fbr = includeFBR ? stageAmount * 0.045 : 0;
                const provincial = includeProvincialTax
                  ? stageAmount * 0.05
                  : 0;

                const netAmount =
                  stageAmount - retention - fbr - provincial;

                return (
                  <tr key={stage.name}>
                    <td style={styles.cell}>{stage.name}</td>
                    <td style={styles.cell}>{stage.percentage}%</td>
                    <td style={styles.cell}>
                      {formatPKR(stageAmount)}
                    </td>
                    <td style={styles.cell}>
                      {formatPKR(retention)}
                    </td>
                    <td style={styles.cell}>
                      {formatPKR(netAmount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div style={styles.card}>
        <h3 style={styles.heading}>Tax Configuration</h3>

        <label style={{ display: "block", marginBottom: "18px" }}>
          <input
            type="checkbox"
            checked={includeFBR}
            onChange={(e) => setIncludeFBR(e.target.checked)}
            style={styles.checkbox}
          />
          FBR Withholding Tax (4.5%) – Optional
        </label>

        <label style={{ display: "block" }}>
          <input
            type="checkbox"
            checked={includeProvincialTax}
            onChange={(e) =>
              setIncludeProvincialTax(e.target.checked)
            }
            style={styles.checkbox}
          />
          Provincial Sales Tax – PRA/KPRA (5%) – Optional
        </label>
      </div>

      <div style={styles.card}>
        <h3 style={styles.heading}>Billing Summary</h3>

        <p>
          Adjusted Contract Value:{" "}
          <strong style={styles.summaryValue}>
            {formatPKR(amount)}
          </strong>
        </p>

        <p>
          Contractor Retention (5%):{" "}
          <strong>{formatPKR(retentionTotal)}</strong>
        </p>

        <p>
          FBR Withholding Tax (4.5%):{" "}
          <strong>{formatPKR(fbrTotal)}</strong>
        </p>

        <p>
          Provincial Sales Tax (5%):{" "}
          <strong>{formatPKR(provincialTotal)}</strong>
        </p>

        <hr style={{ borderColor: "#344563" }} />

        <p>
          Total Deductions:{" "}
          <strong>{formatPKR(totalDeductions)}</strong>
        </p>

        <h3 style={{ color: "#34d399" }}>
          Net Payable: {formatPKR(totalPayable)}
        </h3>
      </div>
    </div>
  );
}

export default MilestoneBilling;
