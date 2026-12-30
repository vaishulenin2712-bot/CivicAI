// NEW FILE: frontend/src/admin/ManageComplaints.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi, COMPLAINT_STATUSES } from "./adminApi";
import StatusBadge from "./StatusBadge";

export default function ManageComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    adminApi
      .listComplaints(filter)
      .then(setComplaints)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div>
      <h2>Manage Complaints</h2>
      <div className="admin-toolbar">
        <label>Filter by status: </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All</option>
          {COMPLAINT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && <div className="admin-alert error">{error}</div>}
      {loading && <p>Loading complaints...</p>}
      {!loading && !error && complaints.length === 0 && <p>No complaints found.</p>}

      {!loading && complaints.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Title</th>
                <th>Category</th>
                <th>Location</th>
                <th>Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => (
                <tr key={c.complaint_id}>
                  <td>{c.complaint_id}</td>
                  <td>{c.title}</td>
                  <td>{c.category}</td>
                  <td>{c.location}</td>
                  <td>{c.created_at ? new Date(c.created_at).toLocaleDateString() : "-"}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>
                    <Link className="admin-btn small" to={`/admin/complaints/${encodeURIComponent(c.complaint_id)}`}>
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
