import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { getComplaint } from "../services/api.js";

export default function ComplaintDetails() {
  const { complaintId } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setComplaint(await getComplaint(complaintId));
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    }
    load();
  }, [complaintId]);

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <div>
      <Link to="/complaints">← Back to my complaints</Link>
      <Alert>{error}</Alert>

      {complaint && (
        <div className="card">
          <h1>{complaint.title}</h1>
          <p><strong>Complaint ID:</strong> {complaint.complaint_id}</p>
          <p><strong>Status:</strong> <StatusBadge status={complaint.status} /></p>
          <p><strong>Category:</strong> {complaint.category}</p>
          <p><strong>Location:</strong> {complaint.location}</p>
          <p><strong>Contact:</strong> {complaint.contact || "Not provided"}</p>
          <p><strong>Submitted on:</strong> {new Date(complaint.created_at).toLocaleString()}</p>
          <p><strong>Last updated:</strong> {new Date(complaint.updated_at).toLocaleString()}</p>
          <h3>Description</h3>
          <p className="answer">{complaint.description}</p>
        </div>
      )}
    </div>
  );
}