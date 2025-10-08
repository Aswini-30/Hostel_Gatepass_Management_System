import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../CommonCss/login.css";

const API_URL = "http://localhost:5000/api";

const WardenLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    gender: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.gender) {
      setError("❌ Please select your gender");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/warden/login`, formData);
      
      if (response.data.success) {
        localStorage.setItem("wardenToken", response.data.token);
        localStorage.setItem("wardenData", JSON.stringify(response.data.warden));
        
        alert("✅ Login Successful!");
        navigate("/warden-dashboard");
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Login failed";
      if (err.response?.status === 404) {
        setError("❌ Email not found. Please check your email address.");
      } else if (err.response?.status === 401) {
        setError("❌ Incorrect password. Please try again.");
      } else if (err.response?.status === 400) {
        setError("❌ Gender mismatch. Please select the correct gender.");
      } else {
        setError(`❌ ${errorMsg}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-icon">👤</div>
        <h2>Warden Login</h2>
        
        {error && <div className="error-message-box">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input 
              type="email" 
              placeholder="Email Address"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>
          <div className="input-group">
            <input 
              type="password" 
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
            />
          </div>
          <div className="input-group">
            <select
              value={formData.gender}
              onChange={(e) => setFormData({...formData, gender: e.target.value})}
              required
            >
              <option value="">Select Gender</option>
              <option value="Male">Male (Boys Hostel)</option>
              <option value="Female">Female (Girls Hostel)</option>
            </select>
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default WardenLogin;