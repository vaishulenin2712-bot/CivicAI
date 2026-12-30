import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import documents from "../data/documents.js";

export default function DocumentGuidance() {
  const [params] = useSearchParams();
  const [filter, setFilter] = useState(params.get("doc") || "");

  const visibleDocs = documents.filter((d) =>
    d.name.toLowerCase().includes(filter.trim().toLowerCase())
  );

  return (
    <div>
      <h1>Document Guidance</h1>
      <Alert type="info">
        Required documents are different for every scheme. This page gives general help only.
        Always check the official instructions of the scheme.
      </Alert>

      <div className="card">
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search a document, e.g. income"
        />
      </div>

      {visibleDocs.length === 0 && <p>No matching document found.</p>}

      {visibleDocs.map((d) => (
        <div className="card" key={d.name}>
          <h3>{d.name}</h3>
          <p><strong>Why it may be required:</strong> {d.why}</p>
          <p><strong>How to prepare:</strong> {d.prepare}</p>
        </div>
      ))}
    </div>
  );
}