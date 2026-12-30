
import { useState } from "react";
import Alert from "../components/Alert.jsx";
import { askAI } from "../services/api.js";

const sampleQuestions = [
  "What government schemes are available for students?",
  "What documents are usually required for a scholarship?",
  "How can I report a civic issue?",
  "What is a government service?",
];

export default function AIAssistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function ask(text) {
    const q = (text ?? question).trim();
    if (!q) {
      setError("Please type a question first.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const data = await askAI(q);
      setMessages((prev) => [{ question: q, answer: data.answer }, ...prev]);
      setQuestion("");
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    ask();
  }

  return (
    <div>
      <h1>AI Assistant</h1>
      <p className="muted">Ask about schemes, documents and civic services. Answers are general guidance only.</p>

      <form className="card" onSubmit={handleSubmit}>
        <textarea
          rows="3"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Type your question here..."
        />
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Thinking..." : "Ask AI"}
        </button>
      </form>

      <p className="muted">Try one of these:</p>
      <div className="chips">
        {sampleQuestions.map((q) => (
          <button key={q} className="chip" disabled={loading} onClick={() => ask(q)}>
            {q}
          </button>
        ))}
      </div>

      <Alert>{error}</Alert>

      {messages.map((m, index) => (
        <div className="card" key={index}>
          <p><strong>You:</strong> {m.question}</p>
          <p className="answer"><strong>CivicAI:</strong> {m.answer}</p>
        </div>
      ))}
    </div>
  );
}