// NEW FILE: frontend/src/admin/ManageSchemes.jsx
import { useEffect, useState } from "react";
import { adminApi } from "./adminApi";

const EMPTY_FORM = {
  name: "",
  description: "",
  category: "",
  eligibility: "",
  benefits: "",
  required_documents: "",
  application_information: "",
};

export default function ManageSchemes() {
  const [schemes, setSchemes] = useState([]);
  const [form, setForm] = useState(null); // null = form hidden
  const [editingId, setEditingId] = useState(null); // null = adding a new scheme
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadSchemes() {
    try {
      setSchemes(await adminApi.listSchemes());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSchemes();
  }, []);

  function openAddForm() {
    setError("");
    setSuccess("");
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  }

  function openEditForm(scheme) {
    setError("");
    setSuccess("");
    setEditingId(scheme.id);
    setForm({
      name: scheme.name || "",
      description: scheme.description || "",
      category: scheme.category || "",
      eligibility: scheme.eligibility || "",
      benefits: scheme.benefits || "",
      required_documents: scheme.required_documents || "",
      application_information: scheme.application_information || "",
    });
  }

  function closeForm() {
    setForm(null);
    setEditingId(null);
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSave(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const required = ["name", "description", "category", "eligibility", "benefits", "required_documents"];
    const missing = required.filter((field) => !form[field].trim());
    if (missing.length > 0) {
      setError("Please fill in: " + missing.map((f) => f.replace("_", " ")).join(", "));
      return;
    }

    setSaving(true);
    try {
      if (editingId === null) {
        await adminApi.createScheme(form);
        setSuccess("Scheme added successfully.");
      } else {
        await adminApi.updateScheme(editingId, form);
        setSuccess("Scheme updated successfully.");
      }
      closeForm();
      await loadSchemes();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(scheme) {
    if (!window.confirm(`Delete the scheme "${scheme.name}"? This cannot be undone.`)) return;
    setError("");
    setSuccess("");
    try {
      await adminApi.deleteScheme(scheme.id);
      setSuccess("Scheme deleted successfully.");
      await loadSchemes();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h2>Manage Schemes</h2>
      {error && <div className="admin-alert error">{error}</div>}
      {success && <div className="admin-alert success">{success}</div>}

      {!form && (
        <p><button className="admin-btn" onClick={openAddForm}>+ Add New Scheme</button></p>
      )}

      {form && (
        <form className="admin-card admin-form" onSubmit={handleSave}>
          <h3>{editingId === null ? "Add New Scheme" : "Edit Scheme"}</h3>

          <label>Name *</label>
          <input name="name" value={form.name} onChange={handleChange} />

          <label>Category *</label>
          <input name="category" value={form.category} onChange={handleChange} placeholder="e.g. Scholarship" />

          <label>Description *</label>
          <textarea name="description" rows="3" value={form.description} onChange={handleChange} />

          <label>Eligibility *</label>
          <textarea name="eligibility" rows="3" value={form.eligibility} onChange={handleChange} />

          <label>Benefits *</label>
          <textarea name="benefits" rows="3" value={form.benefits} onChange={handleChange} />

          <label>Required documents * (one per line)</label>
          <textarea
            name="required_documents"
            rows="5"
            value={form.required_documents}
            onChange={handleChange}
            placeholder={"Aadhaar card\nIncome certificate"}
          />

          <label>Application information</label>
          <textarea name="application_information" rows="3" value={form.application_information} onChange={handleChange} />

          <div className="admin-toolbar">
            <button className="admin-btn" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Scheme"}
            </button>
            <button className="admin-btn secondary" type="button" onClick={closeForm} disabled={saving}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading && <p>Loading schemes...</p>}
      {!loading && schemes.length === 0 && !error && <p>No schemes found. Add one above.</p>}

      {schemes.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Category</th>
                <th>Required documents</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {schemes.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>{s.name}</td>
                  <td>{s.category}</td>
                  <td>{s.required_documents ? s.required_documents.split("\n").length : 0} document(s)</td>
                  <td className="admin-actions">
                    <button className="admin-btn small" onClick={() => openEditForm(s)}>Edit</button>
                    <button className="admin-btn small danger" onClick={() => handleDelete(s)}>Delete</button>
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
