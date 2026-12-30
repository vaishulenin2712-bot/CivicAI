// NEW FILE: frontend/src/admin/AdminDashboard.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "./adminApi";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi.stats().then(setStats).catch((err) => setError(err.message));
  }, []);

  const cards = stats
    ? [
        { label: "Total Complaints", value: stats.total, cls: "" },
        { label: "Submitted", value: stats.submitted, cls: "submitted" },
        { label: "In Progress", value: stats.in_progress, cls: "in-progress" },
        { label: "Resolved", value: stats.resolved, cls: "resolved" },
      ]
    : [];

  return (
    <div>
      <h2>Admin Dashboard</h2>
      {error && <div className="admin-alert error">{error}</div>}
      {!stats && !error && <p>Loading...</p>}
      <div className="admin-grid">
        {cards.map((card) => (
          <div key={card.label} className={`admin-card admin-stat ${card.cls}`}>
            <div className="admin-stat-number">{card.value}</div>
            <div>{card.label}</div>
          </div>
        ))}
      </div>
      <div className="admin-grid">
        <Link className="admin-card admin-link-card" to="/admin/complaints">
          <h3>Manage Complaints</h3>
          <p>View all complaints and update their status.</p>
        </Link>
        <Link className="admin-card admin-link-card" to="/admin/schemes">
          <h3>Manage Schemes</h3>
          <p>Add, edit or delete government schemes.</p>
        </Link>
      </div>
    </div>
  );
}
