import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { getMyComplaints } from "../services/api.js";

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setComplaints(await getMyComplaints());
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div>
      <h1>My Complaints</h1>
      <Alert>{error}</Alert>
      {loading && <p className="muted">Loading...</p>}

      {!loading && !error && complaints.length === 0 && (
        <div className="card">
          <p>You have not reported any issue yet.</p>
          <Link className="btn" to="/report">Report an issue</Link>
        </div>
      )}

      {complaints.length > 0 && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Title</th>
                <th>Category</th>
                <th>Location</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => (
                <tr key={c.complaint_id}>
                  <td><Link to={`/complaints/${c.complaint_id}`}>{c.complaint_id}</Link></td>
                  <td>{c.title}</td>
                  <td>{c.category}</td>
                  <td>{c.location}</td>
                  <td>{new Date(c.created_at).toLocaleDateString()}</td>
                  <td><StatusBadge status={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}