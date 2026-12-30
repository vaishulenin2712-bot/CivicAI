// NEW FILE: frontend/src/admin/AdminLayout.jsx
// Guards every /admin page: asks the BACKEND whether this user is an admin.
import { useEffect, useState } from "react";
import { NavLink, Navigate, Outlet, useNavigate } from "react-router-dom";
import { getAuth, onAuthStateChanged, signOut } from "firebase/auth";
import { adminApi } from "./adminApi";
import "./admin.css";

export default function AdminLayout() {
  const navigate = useNavigate();
  const [state, setState] = useState("checking"); // checking | allowed | denied | error
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(getAuth(), async (user) => {
      if (!user) {
        setState("denied");
        return;
      }
      try {
        const info = await adminApi.me();
        setEmail(info.email);
        setState("allowed");
      } catch (error) {
        if (error.status === 401 || error.status === 403) {
          setState("denied");
        } else {
          setMessage(error.message);
          setState("error");
        }
      }
    });
    return unsubscribe;
  }, []);

  async function handleLogout() {
    await signOut(getAuth());
    navigate("/admin/login", { replace: true });
  }

  if (state === "checking") return <div className="admin-center">Checking admin access...</div>;
  if (state === "denied") return <Navigate to="/admin/login" replace />;
  if (state === "error") {
    return (
      <div className="admin-center">
        <div className="admin-alert error">{message}</div>
        <button className="admin-btn" onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  }

  return (
    <div className="admin-app">
      <header className="admin-header">
        <span className="admin-brand">CivicAI Admin</span>
        <nav className="admin-nav">
          <NavLink to="/admin" end>Dashboard</NavLink>
          <NavLink to="/admin/complaints">Manage Complaints</NavLink>
          <NavLink to="/admin/schemes">Manage Schemes</NavLink>
          <button className="admin-link-btn" onClick={handleLogout}>Logout</button>
        </nav>
        <span className="admin-user">{email}</span>
      </header>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
