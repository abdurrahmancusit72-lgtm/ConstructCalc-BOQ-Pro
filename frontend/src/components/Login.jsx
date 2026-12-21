
import { useState } from "react";
import { loginUser, registerUser } from "../services/api";
import "./Login.css";

function Login({ onLogin }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (isSignUp) {
        await registerUser({
          name: name.trim(),
          email: email.trim(),
          password,
        });

        setSuccess("Account created successfully! Please sign in.");
        setIsSignUp(false);
        setName("");
        setPassword("");
      } else {
        const data = await loginUser(email.trim(), password);
        onLogin(data.user);
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsSignUp(!isSignUp);
    setError("");
    setSuccess("");
    setPassword("");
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
            <span className="form-welcome">
              {isSignUp ? "CREATE YOUR ACCOUNT" : "WELCOME BACK"}
            </span>

            <h1>{isSignUp ? "Sign Up" : "Sign In"}</h1>

            <p>
              {isSignUp
                ? "Create your account to get started."
                : "Enter your account details to access your dashboard."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {isSignUp && (
              <div className="login-input-group">
                <label htmlFor="register-name">Full Name</label>
                <input
                  id="register-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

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
                minLength={8}
                required
              />
            </div>

            {error && <p className="login-error">{error}</p>}
            {success && <p className="login-success">{success}</p>}

            <button type="submit" disabled={loading}>
              {loading
                ? isSignUp
                  ? "Creating Account..."
                  : "Signing In..."
                : isSignUp
                  ? "Create Account"
                  : "Sign In"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <p className="login-switch">
            {isSignUp
              ? "Already have an account?"
              : "Don't have an account?"}
            {" "}
            <button
              type="button"
              onClick={switchMode}
              className="login-switch-button"
            >
              {isSignUp ? "Sign In" : "Sign Up"}
            </button>
          </p>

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
