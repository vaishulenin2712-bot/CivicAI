import { useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import { createComplaint } from "../services/api.js";

// Must match COMPLAINT_CATEGORIES in backend/app/config.py
const CATEGORIES = ["Road", "Garbage", "Water", "Electricity", "Streetlight", "Drainage", "Other"];

const emptyForm = { title: "", description: "", category: "Road", location: "", contact: "" };

export default function ReportIssue() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.title.trim() || !form.description.trim() || !form.location.trim()) {
      setError("Title, description and location are required.");
      return;
    }
    if (form.description.trim().length < 10) {
      setError("Please describe the issue in at least 10 characters.");
      return;
    }

    setLoading(true);
    try {
      const data = await createComplaint({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        location: form.location.trim(),
        contact: form.contact.trim() || null,
      });
      setResult(data);
      setForm(emptyForm);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  if (result) {
    return (
      <div className="card">
        <h1>Complaint submitted ✅</h1>
        <Alert type="success">Your complaint was saved successfully.</Alert>
        <p><strong>Complaint ID:</strong> {result.complaint_id}</p>
        <p><strong>Category:</strong> {result.category}</p>
        <p><strong>Status:</strong> {result.status}</p>
        <p className="muted">Save your complaint ID to track the complaint later.</p>
        <Link className="btn" to={`/complaints/${result.complaint_id}`}>View complaint</Link>{" "}
        <button className="btn btn-secondary" onClick={() => setResult(null)}>Report another issue</button>
      </div>
    );
  }

  return (
    <div>
      <h1>Report a Civic Issue</h1>
      <form className="card" onSubmit={handleSubmit}>
        <Alert>{error}</Alert>

        <label>Issue title *</label>
        <input name="title" value={form.title} onChange={handleChange} maxLength={150} placeholder="e.g. Big pothole near bus stop" />

        <label>Description *</label>
        <textarea name="description" rows="4" value={form.description} onChange={handleChange} maxLength={2000} placeholder="Explain the problem clearly" />

        <label>Category *</label>
        <select name="category" value={form.category} onChange={handleChange}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c === "Other" ? "Other (AI will try to find the category)" : c}</option>
          ))}
        </select>

        <label>Location *</label>
        <input name="location" value={form.location} onChange={handleChange} maxLength={255} placeholder="Street, area, city" />

        <label>Contact information (optional)</label>
        <input name="contact" value={form.contact} onChange={handleChange} maxLength={100} placeholder="Phone number or email" />

        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit complaint"}
        </button>
      </form>
    </div>
  );
}