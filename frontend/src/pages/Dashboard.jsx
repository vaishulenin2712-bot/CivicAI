
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const cards = [
  { title: "AI Assistant", text: "Ask questions about citizen services.", to: "/assistant", icon: "🤖" },
  { title: "Government & Student Schemes", text: "Search schemes and check eligibility.", to: "/schemes", icon: "🎓" },
  { title: "Document Guidance", text: "Understand which documents you may need.", to: "/documents", icon: "📄" },
  { title: "Report Civic Issue", text: "Report road, water, garbage and other problems.", to: "/report", icon: "📢" },
  { title: "My Complaints", text: "Track the complaints you submitted.", to: "/complaints", icon: "📋" },
  { title: "Profile", text: "See your account details.", to: "/profile", icon: "👤" },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div>
      <h1>Welcome, {user.displayName || user.email}</h1>
      <p className="muted">What would you like to do today?</p>

      <div className="grid">
        {cards.map((card) => (
          <Link key={card.to} to={card.to} className="card dashboard-card">
            <div className="icon">{card.icon}</div>
            <h3>{card.title}</h3>
            <p>{card.text}</p>
          </Link>
        ))}
        <button className="card dashboard-card logout-card" onClick={handleLogout}>
          <div className="icon">🚪</div>
          <h3>Logout</h3>
          <p>Sign out of your account.</p>
        </button>
      </div>
    </div>
  );
}