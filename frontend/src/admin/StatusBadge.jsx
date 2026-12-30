// NEW FILE: frontend/src/admin/StatusBadge.jsx
export default function StatusBadge({ status }) {
  const cssClass = String(status || "").toLowerCase().replace(/\s+/g, "-");
  return <span className={`admin-badge ${cssClass}`}>{status}</span>;
}
