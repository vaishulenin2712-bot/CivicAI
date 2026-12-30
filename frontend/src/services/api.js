
import { auth } from "../firebase/firebase";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Makes a readable message from the backend error
function getErrorMessage(data, status) {
  if (data && typeof data.detail === "string") return data.detail;
  if (data && Array.isArray(data.detail)) {
    return data.detail.map((d) => d.msg).join(", ");
  }
  return `Request failed (status ${status}).`;
}

// One function used by all API calls.
async function request(path, options = {}, needsAuth = true) {
  const headers = { "Content-Type": "application/json" };

  if (needsAuth) {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error("You are not logged in. Please log in again.");
    }
    const token = await currentUser.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch (err) {
    throw new Error("Cannot connect to the server. Please check that the backend is running.");
  }

  let data = null;
  try {
    data = await response.json();
  } catch (err) {
    data = null;
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(data, response.status));
  }
  return data;
}

// ---- User ----
export function getMe() {
  return request("/api/users/me");
}

// ---- AI ----
export function askAI(question, schemeId = null) {
  return request("/api/ai/ask", {
    method: "POST",
    body: JSON.stringify({ question, scheme_id: schemeId }),
  });
}

// ---- Schemes ----
export function getSchemes(search = "", category = "") {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (category) params.append("category", category);
  const query = params.toString();
  return request(`/api/schemes${query ? `?${query}` : ""}`, {}, false);
}

export function getSchemeCategories() {
  return request("/api/schemes/categories", {}, false);
}

export function getScheme(id) {
  return request(`/api/schemes/${id}`, {}, false);
}

// ---- Complaints ----
export function createComplaint(data) {
  return request("/api/complaints", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getMyComplaints() {
  return request("/api/complaints/my");
}

export function getComplaint(complaintId) {
  return request(`/api/complaints/${encodeURIComponent(complaintId)}`);
}