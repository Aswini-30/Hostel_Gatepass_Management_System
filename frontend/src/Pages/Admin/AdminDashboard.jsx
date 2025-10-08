import React, { useState, useEffect } from "react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import "./AdminDashboard.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// Configure your backend URL
const API_URL = "http://localhost:5000/api";

export default function AdminDashboard() {
  const navigate = useNavigate();
  
  // State Management
  const [securityList, setSecurityList] = useState([]);
  const [wardenList, setWardenList] = useState([]);
  const [studentList, setStudentList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Active Page State
  const [activePage, setActivePage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Form states
  const [securityForm, setSecurityForm] = useState({
    name: "",
    shift: "Morning",
    phone: "",
    email: "",
    password: "",
  });

  const [wardenForm, setWardenForm] = useState({
    name: "",
    gender: "Male",
    assignedHostel: "Boys Hostel",
    phone: "",
    email: "",
    password: "",
  });

  // Validation errors state
  const [wardenErrors, setWardenErrors] = useState({
    phone: "",
    email: "",
    password: "",
  });

  const [securityErrors, setSecurityErrors] = useState({
    phone: "",
    email: "",
    password: "",
  });

  // Fetch data on component mount
  useEffect(() => {
    fetchSecurityList();
    fetchWardenList();
  }, []);

  // Fetch Security List from Backend
  const fetchSecurityList = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/security`);
      setSecurityList(response.data);
    } catch (error) {
      console.error("Error fetching security list:", error);
      alert("Failed to load security staff data");
    } finally {
      setLoading(false);
    }
  };

  // Fetch Warden List from Backend
  const fetchWardenList = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/wardens`);
      setWardenList(response.data);
    } catch (error) {
      console.error("Error fetching warden list:", error);
      alert("Failed to load warden data");
    } finally {
      setLoading(false);
    }
  };

  // Validation functions
  const validatePhone = (phone) => {
    const phoneRegex = /^[0-9]{10}$/;
    if (!phone) return "Phone number is required";
    if (!phoneRegex.test(phone)) return "Please enter a valid 10-digit phone number";
    return "";
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return "Email is required";
    if (!emailRegex.test(email)) return "Please enter a valid email address";
    return "";
  };

  const validatePassword = (password) => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    if (!password) return "Password is required";
    if (!passwordRegex.test(password)) {
      return "Password must be at least 8 characters, include an uppercase letter, a number, and a special character";
    }
    return "";
  };

  // Excel Download Function
  const handleDownload = async (data, fileName, headers) => {
    if (data.length === 0) {
      alert("No data available to download!");
      return;
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Sheet1");

    worksheet.addRow(headers);

    data.forEach((item) => {
      const row = headers.map((header) => {
        const key = header.toLowerCase().replace(/\s+/g, "");
        return item[key] || "";
      });
      worksheet.addRow(row);
    });

    worksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    worksheet.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF667EEA" },
    };

    worksheet.columns.forEach((column) => {
      column.width = 20;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `${fileName}.xlsx`);
  };

  // Register Security Staff (with Backend API)
  const registerSecurity = async (e) => {
    e.preventDefault();
    
    // Validate all fields
    const phoneError = validatePhone(securityForm.phone);
    const emailError = validateEmail(securityForm.email);
    const passwordError = validatePassword(securityForm.password);

    setSecurityErrors({
      phone: phoneError,
      email: emailError,
      password: passwordError,
    });

    // Check if any errors exist
    if (phoneError || emailError || passwordError || !securityForm.name) {
      if (!securityForm.name) alert("Please enter the name");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_URL}/security`, securityForm);
      
      if (response.data.success) {
        alert("✅ Security Staff Registered Successfully!");
        
        // Reset form
        setSecurityForm({
          name: "",
          shift: "Morning",
          phone: "",
          email: "",
          password: "",
        });
        
        setSecurityErrors({
          phone: "",
          email: "",
          password: "",
        });

        // Refresh the list
        fetchSecurityList();
      }
    } catch (error) {
      console.error("Error registering security:", error);
      const errorMsg = error.response?.data?.message || "Failed to register security staff";
      alert(`❌ ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  // Register Warden (with Backend API)
  const registerWarden = async (e) => {
    e.preventDefault();
    
    // Validate all fields
    const phoneError = validatePhone(wardenForm.phone);
    const emailError = validateEmail(wardenForm.email);
    const passwordError = validatePassword(wardenForm.password);

    setWardenErrors({
      phone: phoneError,
      email: emailError,
      password: passwordError,
    });

    // Check if any errors exist
    if (phoneError || emailError || passwordError || !wardenForm.name) {
      if (!wardenForm.name) alert("Please enter the name");
      return;
    }

    try {
      setLoading(true);
      
      // Prepare warden data with assignedHostel based on gender
      const wardenData = {
        ...wardenForm,
        assignedHostel: wardenForm.gender === "Male" ? "Boys Hostel" : "Girls Hostel"
      };
      
      const response = await axios.post(`${API_URL}/wardens`, wardenData);
      
      if (response.data.success) {
        alert("✅ Warden Registered Successfully!");
        
        // Reset form
        setWardenForm({
          name: "",
          gender: "Male",
          assignedHostel: "Boys Hostel",
          phone: "",
          email: "",
          password: "",
        });
        
        setWardenErrors({
          phone: "",
          email: "",
          password: "",
        });

        // Refresh the list
        fetchWardenList();
      }
    } catch (error) {
      console.error("Error registering warden:", error);
      const errorMsg = error.response?.data?.message || "Failed to register warden";
      alert(`❌ ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  // Delete Functions (Add backend integration if needed)
  const deleteSecurity = (id) => {
    if (window.confirm("Are you sure you want to delete this security staff?")) {
      setSecurityList(securityList.filter((sec) => sec._id !== id));
      // TODO: Add DELETE API call here
    }
  };

  const deleteWarden = (id) => {
    if (window.confirm("Are you sure you want to delete this warden?")) {
      setWardenList(wardenList.filter((war) => war._id !== id));
      // TODO: Add DELETE API call here
    }
  };

  const deleteStudent = (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      setStudentList(studentList.filter((stu) => stu.id !== id));
    }
  };

  // Update wardenForm when gender changes
  const handleGenderChange = (e) => {
    const gender = e.target.value;
    setWardenForm({
      ...wardenForm,
      gender: gender,
      assignedHostel: gender === "Male" ? "Boys Hostel" : "Girls Hostel"
    });
  };

  // Get statistics
  const boysHostelStudents = studentList.filter(s => s.hostel === "Boys Hostel").length;
  const girlsHostelStudents = studentList.filter(s => s.hostel === "Girls Hostel").length;

  // Render Dashboard Overview
  const renderOverview = () => (
    <div className="overview-container">
      <h1 className="page-title">Dashboard Overview</h1>
      <p className="page-subtitle">Welcome to GATEX Admin Panel</p>

      <div className="stats-grid">
        <div className="stat-card stat-security">
          <div className="stat-icon">👮</div>
          <div className="stat-content">
            <h3>Security Staff</h3>
            <p className="stat-number">{securityList.length}</p>
            <p className="stat-label">Total Registered</p>
          </div>
        </div>

        <div className="stat-card stat-warden">
          <div className="stat-icon">👤</div>
          <div className="stat-content">
            <h3>Wardens</h3>
            <p className="stat-number">{wardenList.length}</p>
            <p className="stat-label">Total Registered</p>
          </div>
        </div>

        <div className="stat-card stat-students">
          <div className="stat-icon">🎓</div>
          <div className="stat-content">
            <h3>Total Students</h3>
            <p className="stat-number">{studentList.length}</p>
            <p className="stat-label">Registered by Wardens</p>
          </div>
        </div>

        <div className="stat-card stat-boys">
          <div className="stat-icon">👨‍🎓</div>
          <div className="stat-content">
            <h3>Boys Hostel</h3>
            <p className="stat-number">{boysHostelStudents}</p>
            <p className="stat-label">Students</p>
          </div>
        </div>

        <div className="stat-card stat-girls">
          <div className="stat-icon">👩‍🎓</div>
          <div className="stat-content">
            <h3>Girls Hostel</h3>
            <p className="stat-number">{girlsHostelStudents}</p>
            <p className="stat-label">Students</p>
          </div>
        </div>
      </div>

      <div className="recent-activity">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button className="action-btn" onClick={() => setActivePage("security")}>
            📝 Register Security Staff
          </button>
          <button className="action-btn" onClick={() => setActivePage("warden")}>
            📝 Register Warden
          </button>
          <button className="action-btn" onClick={() => setActivePage("students")}>
             View All Students
          </button>
        </div>
      </div>
    </div>
  );

  // Render Security Page
  const renderSecurityPage = () => (
    <div className="page-container">
      <h1 className="page-title">Security Staff Management</h1>
      
      <div className="section-card">
        <h2 className="section-title">Register New Security Staff</h2>
        <form onSubmit={registerSecurity} className="registration-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                placeholder="Enter full name"
                value={securityForm.name}
                onChange={(e) =>
                  setSecurityForm({ ...securityForm, name: e.target.value })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Shift *</label>
              <select
                value={securityForm.shift}
                onChange={(e) =>
                  setSecurityForm({ ...securityForm, shift: e.target.value })
                }
                required
              >
                <option value="Morning">Morning (6 AM - 2 PM)</option>
                <option value="Afternoon">Afternoon (2 PM - 10 PM)</option>
                <option value="Night">Night (10 PM - 6 AM)</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                placeholder="Enter phone number"
                value={securityForm.phone}
                onChange={(e) => {
                  setSecurityForm({ ...securityForm, phone: e.target.value });
                  setSecurityErrors({ ...securityErrors, phone: "" });
                }}
                onBlur={(e) => {
                  const error = validatePhone(e.target.value);
                  setSecurityErrors({ ...securityErrors, phone: error });
                }}
                className={securityErrors.phone ? "error-input" : ""}
                required
              />
              {securityErrors.phone && (
                <div className="error-message">⚠️ {securityErrors.phone}</div>
              )}
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                placeholder="Enter email address"
                value={securityForm.email}
                onChange={(e) => {
                  setSecurityForm({ ...securityForm, email: e.target.value });
                  setSecurityErrors({ ...securityErrors, email: "" });
                }}
                onBlur={(e) => {
                  const error = validateEmail(e.target.value);
                  setSecurityErrors({ ...securityErrors, email: error });
                }}
                className={securityErrors.email ? "error-input" : ""}
                required
              />
              {securityErrors.email && (
                <div className="error-message">⚠️ {securityErrors.email}</div>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                placeholder="Min 8 chars, 1 uppercase, 1 number, 1 special char"
                value={securityForm.password}
                onChange={(e) => {
                  setSecurityForm({ ...securityForm, password: e.target.value });
                  setSecurityErrors({ ...securityErrors, password: "" });
                }}
                onBlur={(e) => {
                  const error = validatePassword(e.target.value);
                  setSecurityErrors({ ...securityErrors, password: error });
                }}
                className={securityErrors.password ? "error-input" : ""}
                required
              />
              {securityErrors.password && (
                <div className="error-message">⚠️ {securityErrors.password}</div>
              )}
            </div>
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? "Registering..." : "Register Security Staff"}
          </button>
        </form>
      </div>

      <div className="section-card">
        <div className="list-header">
          <h2 className="section-title">
            Registered Security Staff ({securityList.length})
          </h2>
          {securityList.length > 0 && (
            <button
              className="btn-download"
              onClick={() =>
                handleDownload(
                  securityList,
                  "SecurityStaffList",
                  ["Name", "Shift", "Phone", "Email", "Registered Date"]
                )
              }
            >
              ⬇️ Download Excel
            </button>
          )}
        </div>

        {loading ? (
          <div className="empty-state">
            <p>Loading...</p>
          </div>
        ) : securityList.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👮</div>
            <p>No security staff registered yet</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Shift</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {securityList.map((sec) => (
                  <tr key={sec._id}>
                    <td className="name-cell">{sec.name}</td>
                    <td>
                      <span className={`badge badge-${sec.shift.toLowerCase()}`}>
                        {sec.shift}
                      </span>
                    </td>
                    <td>{sec.phone}</td>
                    <td>{sec.email}</td>
                    <td>{new Date(sec.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn-delete-small"
                        onClick={() => deleteSecurity(sec._id)}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  // Render Warden Page
  const renderWardenPage = () => (
    <div className="page-container">
      <h1 className="page-title">Warden Management</h1>
      
      <div className="section-card">
        <h2 className="section-title">Register New Warden</h2>
        <form onSubmit={registerWarden} className="registration-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                placeholder="Enter full name"
                value={wardenForm.name}
                onChange={(e) =>
                  setWardenForm({ ...wardenForm, name: e.target.value })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Gender *</label>
              <select
                value={wardenForm.gender}
                onChange={handleGenderChange}
                required
              >
                <option value="Male">Male (Boys Hostel)</option>
                <option value="Female">Female (Girls Hostel)</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                placeholder="Enter phone number"
                value={wardenForm.phone}
                onChange={(e) => {
                  setWardenForm({ ...wardenForm, phone: e.target.value });
                  setWardenErrors({ ...wardenErrors, phone: "" });
                }}
                onBlur={(e) => {
                  const error = validatePhone(e.target.value);
                  setWardenErrors({ ...wardenErrors, phone: error });
                }}
                className={wardenErrors.phone ? "error-input" : ""}
                required
              />
              {wardenErrors.phone && (
                <div className="error-message">⚠️ {wardenErrors.phone}</div>
              )}
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                placeholder="Enter email address"
                value={wardenForm.email}
                onChange={(e) => {
                  setWardenForm({ ...wardenForm, email: e.target.value });
                  setWardenErrors({ ...wardenErrors, email: "" });
                }}
                onBlur={(e) => {
                  const error = validateEmail(e.target.value);
                  setWardenErrors({ ...wardenErrors, email: error });
                }}
                className={wardenErrors.email ? "error-input" : ""}
                required
              />
              {wardenErrors.email && (
                <div className="error-message">⚠️ {wardenErrors.email}</div>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                placeholder="Min 8 chars, 1 uppercase, 1 number, 1 special char"
                value={wardenForm.password}
                onChange={(e) => {
                  setWardenForm({ ...wardenForm, password: e.target.value });
                  setWardenErrors({ ...wardenErrors, password: "" });
                }}
                onBlur={(e) => {
                  const error = validatePassword(e.target.value);
                  setWardenErrors({ ...wardenErrors, password: error });
                }}
                className={wardenErrors.password ? "error-input" : ""}
                required
              />
              {wardenErrors.password && (
                <div className="error-message">⚠️ {wardenErrors.password}</div>
              )}
            </div>
            <div className="form-group">
              <label>Assigned Hostel</label>
              <input
                type="text"
                value={wardenForm.assignedHostel}
                disabled
                className="disabled-input"
              />
            </div>
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? "Registering..." : "Register Warden"}
          </button>
        </form>
      </div>

      <div className="section-card">
        <div className="list-header">
          <h2 className="section-title">
            Registered Wardens ({wardenList.length})
          </h2>
          {wardenList.length > 0 && (
            <button
              className="btn-download"
              onClick={() =>
                handleDownload(
                  wardenList,
                  "WardenList",
                  ["Name", "Gender", "Assigned Hostel", "Phone", "Email", "Registered Date"]
                )
              }
            >
              ⬇️ Download Excel
            </button>
          )}
        </div>

        {loading ? (
          <div className="empty-state">
            <p>Loading...</p>
          </div>
        ) : wardenList.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👤</div>
            <p>No wardens registered yet</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Gender</th>
                  <th>Assigned Hostel</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {wardenList.map((war) => (
                  <tr key={war._id}>
                    <td className="name-cell">{war.name}</td>
                    <td>
                      <span className={`badge badge-${war.gender.toLowerCase()}`}>
                        {war.gender}
                      </span>
                    </td>
                    <td>
                      <span className="hostel-badge">
                        {war.assignedHostel}
                      </span>
                    </td>
                    <td>{war.phone}</td>
                    <td>{war.email}</td>
                    <td>{new Date(war.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn-delete-small"
                        onClick={() => deleteWarden(war._id)}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  // Render Students Page
  const renderStudentsPage = () => (
    <div className="page-container">
      <h1 className="page-title">Student Records</h1>
      <p className="page-subtitle">Students are registered by Wardens</p>
      
      <div className="section-card">
        <div className="list-header">
          <h2 className="section-title">
            All Students ({studentList.length})
          </h2>
        </div>

        <div className="empty-state">
          <div className="empty-icon">🎓</div>
          <p>No students registered yet</p>
          <p className="empty-subtitle">Students will be added by Wardens after they login</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="admin-dashboard">
      <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          <h2>🏢 Admin Panel</h2>
          <button className="toggle-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? "◀" : "▶"}
          </button>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activePage === "overview" ? "active" : ""}`}
            onClick={() => setActivePage("overview")}
          >
            <span className="nav-icon">📊</span>
            <span className="nav-text">Dashboard</span>
          </button>

          <button
            className={`nav-item ${activePage === "security" ? "active" : ""}`}
            onClick={() => setActivePage("security")}
          >
            <span className="nav-icon">👮</span>
            <span className="nav-text">Security Staff</span>
            <span className="nav-badge">{securityList.length}</span>
          </button>

          <button
            className={`nav-item ${activePage === "warden" ? "active" : ""}`}
            onClick={() => setActivePage("warden")}
          >
            <span className="nav-icon">👤</span>
            <span className="nav-text">Wardens</span>
            <span className="nav-badge">{wardenList.length}</span>
          </button>

          <button
            className={`nav-item ${activePage === "students" ? "active" : ""}`}
            onClick={() => setActivePage("students")}
          >
            <span className="nav-icon">🎓</span>
            <span className="nav-text">Students</span>
            <span className="nav-badge">{studentList.length}</span>
          </button>

          <div className="nav-divider"></div>

          <button
            className="nav-item logout"
            onClick={() => {
              localStorage.removeItem("adminToken");
              navigate("/admin-login");
            }}
          >
            
            <span className="nav-text">Logout</span>
          </button>
        </nav>
      </aside>

      <main className="main-content">
        {activePage === "overview" && renderOverview()}
        {activePage === "security" && renderSecurityPage()}
        {activePage === "warden" && renderWardenPage()}
        {activePage === "students" && renderStudentsPage()}
      </main>
    </div>
  );
}