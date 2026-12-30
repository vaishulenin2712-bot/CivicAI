// NEW FILE: frontend/src/admin/adminApi.js
// All admin API calls. Sends the Firebase ID token with every request.
import { getAuth } from "firebase/auth";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "");

export const COMPLAINT_STATUSES = ["Submitted", "In Progress", "Resolved", "Rejected"];

function readMessage(data, status) {
  if (data && typeof data.detail === "string") return data.detail;
  if (data && Array.isArray(data.detail)) {
    return data.detail.map((d) => `${(d.loc || []).slice(-1)[0]}: ${d.msg}`).join(" | ");
  }
  return `Request failed (status ${status}).`;
}

export async function adminFetch(path, { method = "GET", body } = {}) {
  const user = getAuth().currentUser;
  if (!user) {
    const error = new Error("You are not logged in.");
    error.status = 401;
    throw error;
  }
  const token = await user.getIdToken(); // Firebase refreshes it automatically when expired

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(`Cannot reach the server at ${API_BASE_URL}. Is the backend running?`);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // response had no JSON body
  }
  if (!response.ok) {
    const error = new Error(readMessage(data, response.status));
    error.status = response.status;
    throw error;
  }
  return data;
}

const enc = encodeURIComponent;

export const adminApi = {
  me: () => adminFetch("/api/admin/me"),
  stats: () => adminFetch("/api/admin/stats"),
  listComplaints: (status) => adminFetch(`/api/admin/complaints${status ? `?status=${enc(status)}` : ""}`),
  getComplaint: (id) => adminFetch(`/api/admin/complaints/${enc(id)}`),
  updateStatus: (id, status) =>
    adminFetch(`/api/admin/complaints/${enc(id)}/status`, { method: "PUT", body: { status } }),
  listSchemes: () => adminFetch("/api/admin/schemes"),
  createScheme: (data) => adminFetch("/api/admin/schemes", { method: "POST", body: data }),
  updateScheme: (id, data) => adminFetch(`/api/admin/schemes/${id}`, { method: "PUT", body: data }),
  deleteScheme: (id) => adminFetch(`/api/admin/schemes/${id}`, { method: "DELETE" }),
};
