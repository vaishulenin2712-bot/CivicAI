import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import { getSchemeCategories, getSchemes } from "../services/api.js";

export default function Schemes() {
  const [schemes, setSchemes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the category list once
  useEffect(() => {
    getSchemeCategories().then(setCategories).catch(() => {});
  }, []);

  // Load schemes when the search or category changes
  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        setSchemes(await getSchemes(appliedSearch, category));
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    }
    load();
  }, [appliedSearch, category]);

  function handleSearch(e) {
    e.preventDefault();
    setAppliedSearch(searchText.trim());
  }

  return (
    <div>
      <h1>Government & Student Schemes</h1>
      <Alert type="info">Demo data: these schemes are SAMPLE information for a college project and are not officially verified.</Alert>

      <form className="card filter-row" onSubmit={handleSearch}>
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search schemes..."
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button className="btn" type="submit">Search</button>
      </form>

      <Alert>{error}</Alert>
      {loading && <p className="muted">Loading schemes...</p>}
      {!loading && !error && schemes.length === 0 && <p>No schemes found.</p>}

      <div className="grid">
        {schemes.map((s) => (
          <Link key={s.id} to={`/schemes/${s.id}`} className="card scheme-card">
            <span className="badge badge-blue">{s.category}</span>
            <h3>{s.name}</h3>
            <p>{s.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}