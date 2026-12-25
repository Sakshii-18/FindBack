import { useNavigate, useLocation } from "react-router-dom";
import "../pages/AdminDashboard.css";

function AdminNavbar() {
  const navigate = useNavigate();
  const location = useLocation();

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

        <button
          className={
            location.pathname === "/admin/notifications"
              ? "nav-link active"
              : "nav-link"
          }
          onClick={() => navigate("/admin/notifications")}
        >
          Notifications
        </button>
      </nav>

      <button className="logout-btn" onClick={handleLogout}>
        Logout
      </button>
    </header>
  );
}

export default AdminNavbar;