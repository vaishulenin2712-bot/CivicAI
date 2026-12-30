import { useEffect, useState } from "react";
import Alert from "../components/Alert.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getMe } from "../services/api.js";

export default function Profile() {
  const { user } = useAuth();
  const [dbUser, setDbUser] = useState(null);
  const [error, setError] = useState("");

  // Also ask the backend, to confirm the token works and the user is saved in PostgreSQL
  useEffect(() => {
    getMe().then(setDbUser).catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <h1>My Profile</h1>
      <Alert>{error}</Alert>
      <div className="card">
        <p><strong>Name:</strong> {user.displayName || "Not set"}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>User ID:</strong> {user.uid}</p>
        {dbUser && (
          <p><strong>Member since:</strong> {new Date(dbUser.created_at).toLocaleDateString()}</p>
        )}
      </div>
    </div>
  );
}