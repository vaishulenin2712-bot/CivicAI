
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">CivicAI</Link>
      <div className="nav-links">
        <Link to="/assistant">AI Assistant</Link>
        <Link to="/schemes">Schemes</Link>
        <Link to="/report">Report Issue</Link>
        <Link to="/complaints">My Complaints</Link>
        <Link to="/profile">Profile</Link>
        <button className="btn btn-small btn-light" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}