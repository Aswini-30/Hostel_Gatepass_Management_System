import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminLogin.css";

const AdminLogin = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [timer, setTimer] = useState(0);

  // Hardcoded Admin credentials
  const adminUser = "AdminNec";
  const adminEmail = "aswiniganesan30@gmail.com";

  // Function to send OTP via backend
  const handleSendOtp = async () => {
    setError("");
    if (email !== adminEmail) {
      setError("❌ Invalid Email!");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      console.log(data);

      if (res.ok) {
        setError("✅ OTP sent to your email!");
        setOtpSent(true);
        setTimer(60);

        // Countdown timer for 60 seconds
        const interval = setInterval(() => {
          setTimer((prev) => {
            if (prev <= 1) {
              clearInterval(interval);
              setOtpSent(false);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setError(`❌ ${data.message}`);
      }
    } catch (err) {
      console.error(err);
      setError("❌ Error sending OTP. Try again.");
    }
  };

  // Function to handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    // Validate username
    if (username !== adminUser) {
      setError("❌ Invalid Username!");
      return;
    }

    // Validate email
    if (email !== adminEmail) {
      setError("❌ Invalid Email!");
      return;
    }

    // Verify OTP via backend
    try {
      const res = await fetch("http://localhost:5000/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();
      console.log(data);

      if (res.ok && data.success) {
        alert("✅ Admin Login Successful!");
        navigate("/admin/dashboard"); // Navigate to dashboard
      } else {
        setError("❌ Invalid OTP!");
      }
    } catch (err) {
      console.error(err);
      setError("❌ Error verifying OTP. Try again.");
    }
  };

  // Function to navigate back to Home page
  const handleBack = () => {
    navigate("/"); // Change '/' to your home route if different
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-container">
        {/* Back Button */}
        <button className="back-btn" onClick={handleBack}>
          ← Back to Home
        </button>

        <h2>Admin Login</h2>
        <form onSubmit={handleLogin}>
          <div className="admin-input-group">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="admin-input-group otp-group">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button
              type="button"
              className="send-otp-btn"
              onClick={handleSendOtp}
              disabled={otpSent}
            >
              {otpSent ? `Resend in ${timer}s` : "Send OTP"}
            </button>
          </div>

          <div className="admin-input-group">
            <input
              type="text"
              placeholder="OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
          </div>

          {error && <p className="admin-error">{error}</p>}

          <button type="submit" className="admin-login-btn">
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
