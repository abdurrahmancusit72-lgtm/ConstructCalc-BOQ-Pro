
import { useState } from "react";
import "./Settings.css";

function Settings() {
  const [profile, setProfile] = useState({
    name: JSON.parse(localStorage.getItem("user") || "{}").name || "",
    email: JSON.parse(localStorage.getItem("user") || "{}").email || "",
  });

  const [company, setCompany] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const [preferences, setPreferences] = useState({
    notifications: true,
    language: "English",
    currency: "PKR",
  });

  const [message, setMessage] = useState("");

  const handleProfileSave = (e) => {
    e.preventDefault();

    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");

    const updatedUser = {
      ...savedUser,
      name: profile.name,
      email: profile.email,
    };

    localStorage.setItem("user", JSON.stringify(updatedUser));
    setMessage("Profile information saved locally.");
  };

  const handleCompanySave = (e) => {
    e.preventDefault();
    setMessage("Company information saved for this session.");
  };

  const handlePreferencesSave = (e) => {
    e.preventDefault();
    setMessage("Account preferences saved for this session.");
  };

  return (
    <div className="settings-page">
      <div className="section-heading">
        <div>
          <h2>Account Settings</h2>
          <p>Manage your profile, company information and preferences.</p>
        </div>
      </div>

      {message && (
        <div className="login-success">
          {message}
        </div>
      )}

      <section className="projects">
        <h2>Profile Information</h2>
        <p>Manage your personal account information.</p>

        <form onSubmit={handleProfileSave}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) =>
                setProfile({ ...profile, name: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) =>
                setProfile({ ...profile, email: e.target.value })
              }
              required
            />
          </div>

          <button type="submit">Save Profile</button>
        </form>
      </section>

      <section className="projects">
        <h2>Company Information</h2>
        <p>Enter your company details.</p>

        <form onSubmit={handleCompanySave}>
          <div className="form-group">
            <label>Company Name</label>
            <input
              type="text"
              value={company.name}
              onChange={(e) =>
                setCompany({ ...company, name: e.target.value })
              }
              placeholder="Enter company name"
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="text"
              value={company.phone}
              onChange={(e) =>
                setCompany({ ...company, phone: e.target.value })
              }
              placeholder="Enter phone number"
            />
          </div>

          <div className="form-group">
            <label>Company Address</label>
            <input
              type="text"
              value={company.address}
              onChange={(e) =>
                setCompany({ ...company, address: e.target.value })
              }
              placeholder="Enter company address"
            />
          </div>

          <button type="submit">Save Company Information</button>
        </form>
      </section>

      <section className="projects">
        <h2>Account Preferences</h2>
        <p>Customize your account preferences.</p>

        <form onSubmit={handlePreferencesSave}>
          <div className="form-group">
            <label>Language</label>
            <select
              value={preferences.language}
              onChange={(e) =>
                setPreferences({
                  ...preferences,
                  language: e.target.value,
                })
              }
            >
              <option value="English">English</option>
              <option value="Urdu">Urdu</option>
            </select>
          </div>

          <div className="form-group">
            <label>Currency</label>
            <select
              value={preferences.currency}
              onChange={(e) =>
                setPreferences({
                  ...preferences,
                  currency: e.target.value,
                })
              }
            >
              <option value="PKR">PKR</option>
            </select>
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={preferences.notifications}
                onChange={(e) =>
                  setPreferences({
                    ...preferences,
                    notifications: e.target.checked,
                  })
                }
              />
              Enable Notifications
            </label>
          </div>

          <button type="submit">Save Preferences</button>
        </form>
      </section>
    </div>
  );
}

export default Settings;
