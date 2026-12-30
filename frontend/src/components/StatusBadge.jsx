
export default function StatusBadge({ status }) {
  const cssClass = "badge status-" + status.toLowerCase().replace(" ", "-");
  return <span className={cssClass}>{status}</span>;
}