import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../pages/AdminDashboard.css";

function AdminNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <header className="admin-navbar">
      <div className="nav-brand">
        <div className="brand-icon">FB</div>
        <span className="brand-name">FindBack</span>
        <span className="admin-badge">ADMIN</span>
      </div>

      <nav className="nav-links">
        <button
          className={
            location.pathname === "/admin/dashboard"
              ? "nav-link active"
              : "nav-link"
          }
          onClick={() => navigate("/admin/dashboard")}
        >
          Admin Dashboard
        </button>

        <button
          className={
            location.pathname === "/admin/users"
              ? "nav-link active"
              : "nav-link"
          }
          onClick={() => navigate("/admin/users")}
        >
          Users
        </button>

        <button
          className={
            location.pathname === "/admin/reports"
              ? "nav-link active"
              : "nav-link"
          }
          onClick={() => navigate("/admin/reports")}
        >
          All Reports
        </button>

        <button
          className={
            location.pathname === "/admin/matches"
              ? "nav-link active"
              : "nav-link"
          }
          onClick={() => navigate("/admin/matches")}
        >
          AI Matches
        </button>
      </nav>

      <div style={{ display: "flex", alignItems: "center", gap: "10px", position: "relative" }}>
        {/* Bell Icon Dropdown */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            title="Notifications"
            style={{
              background: "transparent",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              padding: "6px 10px",
              cursor: "pointer",
              fontSize: "16px",
            }}
          >
            🔔
          </button>

          {showDropdown && (
            <div
              style={{
                position: "absolute",
                top: "110%",
                right: 0,
                width: "220px",
                backgroundColor: "#ffffff",
                border: "1px solid #cbd5e1",
                borderRadius: "10px",
                boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
                zIndex: 1000,
                padding: "10px",
              }}
            >
              <div
                style={{
                  fontWeight: "700",
                  fontSize: "13px",
                  color: "#0f172a",
                  marginBottom: "8px",
                  borderBottom: "1px solid #e2e8f0",
                  paddingBottom: "6px",
                }}
              >
                Admin Notifications
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowDropdown(false);
                  navigate("/admin/notifications");
                }}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "6px",
                  padding: "8px 10px",
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "#15803d",
                  cursor: "pointer",
                }}
              >
                Send New Notification →
              </button>
            </div>
          )}
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default AdminNavbar;