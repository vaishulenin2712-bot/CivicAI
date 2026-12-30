
import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AIAssistant from "./pages/AIAssistant.jsx";
import Schemes from "./pages/Schemes.jsx";
import SchemeDetails from "./pages/SchemeDetails.jsx";
import DocumentGuidance from "./pages/DocumentGuidance.jsx";
import ReportIssue from "./pages/ReportIssue.jsx";
import MyComplaints from "./pages/MyComplaints.jsx";
import ComplaintDetails from "./pages/ComplaintDetails.jsx";
import Profile from "./pages/Profile.jsx";

// Admin pages
import AdminLogin from "./admin/AdminLogin.jsx";
import AdminLayout from "./admin/AdminLayout.jsx";
import AdminDashboard from "./admin/AdminDashboard.jsx";
import ManageComplaints from "./admin/ManageComplaints.jsx";
import ComplaintDetail from "./admin/ComplaintDetail.jsx";
import ManageSchemes from "./admin/ManageSchemes.jsx";

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin login */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin pages */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="complaints" element={<ManageComplaints />} />
        <Route
          path="complaints/:complaintId"
          element={<ComplaintDetail />}
        />
        <Route path="schemes" element={<ManageSchemes />} />
      </Route>

      {/* Existing pages that need user login */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/assistant" element={<AIAssistant />} />
        <Route path="/schemes" element={<Schemes />} />
        <Route path="/schemes/:id" element={<SchemeDetails />} />
        <Route path="/documents" element={<DocumentGuidance />} />
        <Route path="/report" element={<ReportIssue />} />
        <Route path="/complaints" element={<MyComplaints />} />
        <Route
          path="/complaints/:complaintId"
          element={<ComplaintDetails />}
        />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Unknown pages */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
