
import { useState } from "react";
import { loginUser } from "../services/api";
import "./Login.css";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await loginUser(email, password);
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-visual">
        <div className="login-brand">
          <div className="brand-icon">CC</div>
          <div>
            <h2>ConstructCalc</h2>
            <span>BOQ PRO</span>
          </div>
        </div>

        <div className="login-visual-content">
          <span className="visual-tag">CONSTRUCTION MANAGEMENT</span>
          <h1>
            Build Smarter.
            <br />
            Manage Better.
          </h1>
          <p>
            One powerful platform to manage construction projects,
            budgets, quantities and site operations.
          </p>
        </div>

        <div className="visual-footer">
          <span>CONSTRUCTCALC & BOQ PRO</span>
          <span>BUILT FOR BETTER CONSTRUCTION</span>
        </div>
      </div>

      <div className="login-form-section">
        <div className="login-card">
          <div className="mobile-brand">
            <div className="brand-icon">CC</div>
            <h2>Construct<span>Calc</span></h2>
          </div>

          <div className="form-heading">
            <span className="form-welcome">WELCOME BACK</span>
            <h1>Sign In</h1>
            <p>Enter your account details to access your dashboard.</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="login-input-group">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="login-input-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && <p className="login-error">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="login-security">
            <span className="security-dot"></span>
            Secure Admin Access
          </div>

          <p className="login-footer">
            © 2026 ConstructCalc & BOQ Pro. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
