import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const isLostActive =
    location.pathname === "/my-lost-reports" ||
    location.pathname === "/report-lost";

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <nav className="fb-navbar">
      <Link to="/dashboard" className="fb-logo">
        FindBack
      </Link>

      <div className="fb-nav-links">
        <Link
          to="/dashboard"
          className={location.pathname === "/dashboard" ? "fb-active" : ""}
        >
          Dashboard
        </Link>
        <Link
          to="/my-lost-reports"
          className={isLostActive ? "fb-active" : ""}
        >
          Lost Reports
        </Link>
        <Link
          to="/my-found-reports"
          className={
            location.pathname === "/my-found-reports" ? "fb-active" : ""
          }
        >
          Found Reports
        </Link>
        <Link
          to="/notifications"
          className={location.pathname === "/notifications" ? "fb-active" : ""}
        >
          Notifications
        </Link>
      </div>

      <div className="fb-nav-actions">
        <Link
          to="/profile"
          className={`fb-btn-profile ${
            location.pathname === "/profile" ? "fb-profile-active" : ""
          }`}
        >
          Profile
        </Link>
        <button className="fb-btn-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}