// NEW FILE: frontend/src/admin/AdminLogin.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAuth, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { adminApi } from "./adminApi";
import "./admin.css";

function loginMessage(code) {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Wrong email or password.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "auth/network-request-failed":
      return "Network problem. Check your internet connection.";
    default:
      return "Could not log in. Please try again.";
  }
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);

    try {
      await signInWithEmailAndPassword(getAuth(), email.trim(), password);
    } catch (err) {
      setError(loginMessage(err.code));
      setLoading(false);
      return;
    }

    try {
      await adminApi.me(); // the backend decides if this account is an admin
      navigate("/admin", { replace: true });
    } catch (err) {
      if (err.status === 403) {
        await signOut(getAuth());
        setError("This account is not authorized as an administrator.");
      } else {
        setError(err.message);
      }
      setLoading(false);
    }
  }

  return (
    <div className="admin-center">
      <form className="admin-card admin-login-box" onSubmit={handleSubmit}>
        <h2>Admin Login</h2>
        {error && <div className="admin-alert error">{error}</div>}
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        <button className="admin-btn" type="submit" disabled={loading}>
          {loading ? "Checking..." : "Login as Admin"}
        </button>
        <p className="admin-small"><Link to="/">Back to CivicAI</Link></p>
      </form>
    </div>
  );
}
