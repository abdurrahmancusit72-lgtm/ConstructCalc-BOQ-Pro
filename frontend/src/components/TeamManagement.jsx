
import { useEffect, useState } from "react";
import {
  getTeamMembers,
  createTeamMember,
} from "../services/api";

function TeamManagement() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "client",
  });

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const data = await getTeamMembers();
      setMembers(data.members || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setSaving(true);

      await createTeamMember(form);

      setSuccess("Team member created successfully!");

      setForm({
        name: "",
        email: "",
        password: "",
        role: "client",
      });

      await fetchMembers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const formatRole = (role) => {
    const roles = {
      builder_admin: "Builder Admin",
      client: "Client",
      site_engineer: "Site Engineer",
      quantity_surveyor: "Quantity Surveyor",
    };

    return roles[role] || role;
  };

  return (
    <div className="team-management">

      <div className="team-summary">
        <div className="stat-card">
          <p>Total Team Members</p>
          <h2>{members.length}</h2>
          <small>Registered company members</small>
        </div>
      </div>

      <section className="team-form-section">
        <div className="section-heading">
          <div>
            <h2>Add Team Member</h2>
            <p>Create an account for your company team.</p>
          </div>
        </div>

        {error && <div className="login-error">{error}</div>}
        {success && <div className="team-success">{success}</div>}

        <form className="team-form" onSubmit={handleSubmit}>
          <div className="team-form-grid">

            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email address"
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                minLength="8"
                required
              />
            </div>

            <div className="form-group">
              <label>Assign Role</label>
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                required
              >
                <option value="client">Client</option>
                <option value="site_engineer">Site Engineer</option>
                <option value="quantity_surveyor">
                  Quantity Surveyor
                </option>
              </select>
            </div>

          </div>

          <button type="submit" disabled={saving}>
            {saving ? "Creating..." : "+ Create Team Member"}
          </button>
        </form>
      </section>

      <section className="team-list-section">
        <div className="section-heading">
          <div>
            <h2>Company Team Members</h2>
            <p>All registered members of your workspace.</p>
          </div>

          <button className="view-btn" onClick={fetchMembers}>
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="empty-state">
            Loading team members...
          </div>
        ) : members.length === 0 ? (
          <div className="empty-state">
            No team members found.
          </div>
        ) : (
          <div className="project-table-wrapper">
            <table className="project-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                </tr>
              </thead>

              <tbody>
                {members.map((member) => (
                  <tr key={member._id}>
                    <td>{member.name}</td>
                    <td>{member.email}</td>
                    <td>{formatRole(member.role)}</td>
                    <td>
                      {new Date(member.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  );
}

export default TeamManagement;
