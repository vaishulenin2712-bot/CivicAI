
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import { askAI, getScheme } from "../services/api.js";

export default function SchemeDetails() {
  const { id } = useParams();
  const [scheme, setScheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setScheme(await getScheme(id));
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    }
    load();
  }, [id]);

  async function explainWithAI() {
    setAiError("");
    setAiAnswer("");
    setAiLoading(true);
    try {
      const data = await askAI("Explain this scheme in simple words.", scheme.id);
      setAiAnswer(data.answer);
    } catch (err) {
      setAiError(err.message);
    }
    setAiLoading(false);
  }

  if (loading) return <p className="muted">Loading...</p>;
  if (error) {
    return (
      <div>
        <Alert>{error}</Alert>
        <Link to="/schemes">← Back to schemes</Link>
      </div>
    );
  }

  const documents = scheme.required_documents.split(",").map((d) => d.trim()).filter(Boolean);

  return (
    <div>
      <Link to="/schemes">← Back to schemes</Link>
      <Alert type="info">Demo data: this is SAMPLE information and is not officially verified.</Alert>

      <div className="card">
        <span className="badge badge-blue">{scheme.category}</span>
        <h1>{scheme.name}</h1>
        <p>{scheme.description}</p>

        <h3>Eligibility</h3>
        <p>{scheme.eligibility}</p>

        <h3>Benefits</h3>
        <p>{scheme.benefits}</p>

        <h3>Required documents</h3>
        <p className="muted">Document requirements depend on the specific scheme. Always confirm with the official source.</p>
        <ul>
          {documents.map((doc) => (
            <li key={doc}>
              {doc} – <Link to={`/documents?doc=${encodeURIComponent(doc)}`}>why is it needed?</Link>
            </li>
          ))}
        </ul>

        <h3>How to apply</h3>
        <p>{scheme.application_information}</p>
      </div>

      <div className="card">
        <h3>Need it in simpler words?</h3>
        <button className="btn" onClick={explainWithAI} disabled={aiLoading}>
          {aiLoading ? "Thinking..." : "Explain this scheme with AI"}
        </button>
        <Alert>{aiError}</Alert>
        {aiAnswer && <p className="answer">{aiAnswer}</p>}
      </div>
    </div>
  );
}