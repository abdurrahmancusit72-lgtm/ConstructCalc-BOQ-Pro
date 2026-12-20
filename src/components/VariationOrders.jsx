
import { useState } from "react";

function VariationOrders() {
  const [orders, setOrders] = useState([]);
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [baseline, setBaseline] = useState("");

  const formatCurrency = (value) =>
    `PKR ${Number(value || 0).toLocaleString("en-PK")}`;

  const approvedTotal = orders
    .filter((order) => order.status === "Approved")
    .reduce((total, order) => total + order.amount, 0);

  const adjustedContract = Number(baseline || 0) + approvedTotal;

  const addOrder = (e) => {
    e.preventDefault();

    if (!projectName.trim() || !description.trim() || Number(amount) <= 0) {
      return;
    }

    const newOrder = {
      id: Date.now(),
      projectName: projectName.trim(),
      description: description.trim(),
      amount: Number(amount),
      status: "Pending",
    };

    setOrders((previous) => [...previous, newOrder]);

    setProjectName("");
    setDescription("");
    setAmount("");
  };

  const updateStatus = (id, status) => {
    setOrders((previous) =>
      previous.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );
  };

  const styles = {
    card: {
      background: "#111c32",
      border: "1px solid #263650",
      borderRadius: "12px",
      padding: "20px",
      color: "#e5eaf3",
    },
    input: {
      width: "100%",
      padding: "11px",
      marginTop: "7px",
      background: "#0b1425",
      border: "1px solid #34445e",
      borderRadius: "7px",
      color: "#ffffff",
      boxSizing: "border-box",
    },
    label: {
      display: "block",
      fontSize: "13px",
      color: "#aab8cc",
      marginBottom: "15px",
    },
    button: {
      padding: "10px 17px",
      border: "none",
      borderRadius: "7px",
      cursor: "pointer",
      fontWeight: "600",
    },
  };

  return (
    <div style={{ color: "#e5eaf3" }}>
      <div style={{ marginBottom: "22px" }}>
        <h2>Variation / Change Orders</h2>
        <p style={{ color: "#9aaac0" }}>
          Manage additional client work separately from the original BOQ.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "15px",
          marginBottom: "22px",
        }}
      >
        <div style={styles.card}>
          <p style={{ color: "#9aaac0" }}>Original BOQ Contract Value</p>
          <h2>{formatCurrency(baseline)}</h2>
          <input
            type="number"
            min="0"
            value={baseline}
            onChange={(e) => setBaseline(e.target.value)}
            placeholder="Enter original BOQ value"
            style={styles.input}
          />
        </div>

        <div style={styles.card}>
          <p style={{ color: "#9aaac0" }}>Approved Variation Orders</p>
          <h2>{formatCurrency(approvedTotal)}</h2>
        </div>

        <div style={styles.card}>
          <p style={{ color: "#9aaac0" }}>Adjusted Contract Value</p>
          <h2 style={{ color: "#42c98a" }}>
            {formatCurrency(adjustedContract)}
          </h2>
        </div>
      </div>

      <div style={{ ...styles.card, marginBottom: "22px" }}>
        <h3>Create Variation Order</h3>

        <form onSubmit={addOrder}>
          <label style={styles.label}>
            Project Name
            <input
              style={styles.input}
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Enter project name"
              required
            />
          </label>

          <label style={styles.label}>
            Additional Work Description
            <textarea
              style={{ ...styles.input, minHeight: "90px", resize: "vertical" }}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the additional client work"
              required
            />
          </label>

          <label style={styles.label}>
            Additional Cost (PKR)
            <input
              style={styles.input}
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter additional cost"
              required
            />
          </label>

          <button
            type="submit"
            style={{
              ...styles.button,
              background: "#2878e5",
              color: "white",
            }}
          >
            + Create Variation Order
          </button>
        </form>
      </div>

      <div style={styles.card}>
        <h3>Variation Orders Record</h3>

        {orders.length === 0 ? (
          <p style={{ color: "#9aaac0" }}>
            No variation orders available. Create a new variation order above.
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: "650px",
              }}
            >
              <thead>
                <tr style={{ textAlign: "left", color: "#9aaac0" }}>
                  <th style={{ padding: "12px" }}>Project</th>
                  <th style={{ padding: "12px" }}>Description</th>
                  <th style={{ padding: "12px" }}>Amount</th>
                  <th style={{ padding: "12px" }}>Status</th>
                  <th style={{ padding: "12px" }}>Action</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} style={{ borderTop: "1px solid #263650" }}>
                    <td style={{ padding: "12px" }}>{order.projectName}</td>
                    <td style={{ padding: "12px" }}>{order.description}</td>
                    <td style={{ padding: "12px" }}>
                      {formatCurrency(order.amount)}
                    </td>
                    <td style={{ padding: "12px" }}>
                      <span
                        style={{
                          color:
                            order.status === "Approved"
                              ? "#42c98a"
                              : order.status === "Rejected"
                              ? "#f07878"
                              : "#eab85b",
                        }}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td style={{ padding: "12px" }}>
                      {order.status === "Pending" ? (
                        <div style={{ display: "flex", gap: "7px" }}>
                          <button
                            style={{
                              ...styles.button,
                              background: "#176b4a",
                              color: "white",
                            }}
                            onClick={() => updateStatus(order.id, "Approved")}
                          >
                            Approve
                          </button>

                          <button
                            style={{
                              ...styles.button,
                              background: "#813c42",
                              color: "white",
                            }}
                            onClick={() => updateStatus(order.id, "Rejected")}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span style={{ color: "#9aaac0" }}>Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p style={{ color: "#9aaac0", fontSize: "12px", marginTop: "18px" }}>
          Approved variation amounts are reflected in the adjusted contract
          value for subsequent milestone billing.
        </p>
      </div>
    </div>
  );
}

export default VariationOrders;
