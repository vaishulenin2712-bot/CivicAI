// NEW FILE: frontend/src/admin/ComplaintDetail.jsx
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { adminApi, COMPLAINT_STATUSES } from "./adminApi";
import StatusBadge from "./StatusBadge";

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : "-";
}

export default function ComplaintDetail() {
  const { complaintId } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    adminApi
      .getComplaint(complaintId)
      .then((data) => {
        setComplaint(data);
        setNewStatus(data.status);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [complaintId]);

  async function handleUpdate() {
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const updated = await adminApi.updateStatus(complaintId, newStatus);
      setComplaint(updated); // refresh the screen with what the database saved
      setSuccess(`Status updated to "${updated.status}".`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Loading complaint...</p>;

  return (
    <div>
      <p><Link to="/admin/complaints">&larr; Back to complaints</Link></p>
      {error && <div className="admin-alert error">{error}</div>}
      {success && <div className="admin-alert success">{success}</div>}

      {complaint && (
        <div className="admin-card">
          <h2>{complaint.title}</h2>
          <p><b>Complaint ID:</b> {complaint.complaint_id}</p>
          <p><b>Status:</b> <StatusBadge status={complaint.status} /></p>
          <p><b>Category:</b> {complaint.category}</p>
          <p><b>Location:</b> {complaint.location}</p>
          <p><b>Contact:</b> {complaint.contact_info || "Not provided"}</p>
          <p><b>Submitted:</b> {formatDate(complaint.created_at)}</p>
          <p><b>Last updated:</b> {formatDate(complaint.updated_at)}</p>
          <p><b>Description:</b></p>
          <p className="admin-pre">{complaint.description}</p>

          <hr />
          <h3>Update status</h3>
          <div className="admin-toolbar">
            <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
              {COMPLAINT_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button className="admin-btn" onClick={handleUpdate} disabled={saving || newStatus === complaint.status}>
              {saving ? "Saving..." : "Update Status"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
