import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./Pages/Home/Home";
import AdminLogin from "./Pages/Admin/AdminLogin";
import StudentLogin from "./Pages/Student/StudentLogin";
import WardenLogin from "./Pages/Warden/WardenLogin";
import SecurityLogin from "./Pages/Security/SecurityLogin";
import AdminDashboard from "./Pages/Admin/AdminDashboard";  // ✅ Import Dashboard

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/admin-login" element={<AdminLogin />} />
      <Route path="/student-login" element={<StudentLogin />} />
      <Route path="/warden-login" element={<WardenLogin />} />
      <Route path="/security-login" element={<SecurityLogin />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} /> {/* ✅ Add Route */}
    </Routes>
  );
}

export default App;
