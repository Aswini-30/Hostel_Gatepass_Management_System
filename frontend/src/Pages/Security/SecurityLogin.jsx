import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../CommonCss/login.css";

const API_URL = "http://localhost:5000/api";

const SecurityLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/security/login`, formData);
      
      if (response.data.success) {
        // Store token and user data
        localStorage.setItem("securityToken", response.data.token);
        localStorage.setItem("securityData", JSON.stringify(response.data.security));
        
        alert("✅ Login Successful!");
        navigate("/security-dashboard");
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Login failed";
      if (err.response?.status === 404) {
        setError("❌ Email not found. Please check your email address.");
      } else if (err.response?.status === 401) {
        setError("❌ Incorrect password. Please try again.");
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
        <div className="login-icon">🛡️</div>
        <h2>Security Login</h2>
        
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
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SecurityLogin;