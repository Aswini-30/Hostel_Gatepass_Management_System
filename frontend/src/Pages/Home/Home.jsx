import React from "react";
import "./Home.css";
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="home-container">
      {/* Navbar */}
      <nav className="navbar">
        <h1 className="logo">GATEX</h1>
        <ul className="nav-links">
          <li>
            <a href="#home">Home</a>
          </li>
          <li>
            <a href="#about">About</a>
          </li>
          <li>
            <a href="#contact">Contact</a>
          </li>
        </ul>
      </nav>

      {/* Welcome Section */}
      <section id="home" className="welcome-section">
        <h1>WELCOME TO GATEX</h1>
        <p>
          Smart gatepass management system for students, wardens, and security.
          Fast, paperless, and reliable entry–exit monitoring.
        </p>
      </section>

      {/* Role Cards */}
      <section className="roles">
        <div className="role-card admin">
          <span className="emoji">👤</span>
          <h3>Admin</h3>
          <Link to="/admin-login">
            <button className="login-btn">Login</button>
          </Link>
        </div>
        <div className="role-card student">
          <span className="emoji">🎓</span>
          <h3>Student</h3>
          <Link to="/student-login">
            <button className="login-btn">Login</button>
          </Link>
        </div>
        <div className="role-card warden">
          <span className="emoji">👨‍🏫</span>
          <h3>Warden</h3>
          <Link to="/warden-login">
            <button className="login-btn">Login</button>
          </Link>
        </div>
        <div className="role-card security">
          <span className="emoji">👮</span>
          <h3>Security</h3>
          <Link to="/security-login">
            <button className="login-btn">Login</button>
          </Link>
        </div>
        <div className="role-card parent">
          <span className="emoji">👨‍👩‍👦‍👦</span>
          <h3>Parent</h3>
          <Link to="/parent-login">
            <button className="login-btn">Login</button>
          </Link>
        </div>
      </section>

      {/* About Section */}
      <section id="about">
        <div className="about-section">
          <h2>About us</h2>
          <ul className="about-list">
            <li>Replaces manual registers with a secure digital solution.</li>
            <li>Students can request gatepasses easily.</li>
            <li>Wardens can review and approve requests quickly.</li>
            <li>Security can verify gatepasses instantly at the gate.</li>
            <li>Fast, paperless, and reliable entry-exit monitoring.</li>
          </ul>
        </div>
      </section>

      {/* Contact Section */}
      <footer id="contact" className="footer">
        <p>Contact: +91 9894534534</p>
        <p>Email: gatex@gmail.com</p>
      </footer>
    </div>
  );
};

export default Home;
