import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const isLostActive =
    location.pathname === "/my-lost-reports" ||
    location.pathname === "/report-lost";

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch("http://localhost:8081/api/notifications/my", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setNotifications(data))
      .catch(() => {});
  }, [location.pathname]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const latestNotifications = notifications.slice(0, 3);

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

      <div className="fb-nav-actions" style={{ position: "relative" }}>
        {/* Bell Icon Dropdown */}
        <div style={{ position: "relative", display: "inline-block" }}>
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
              position: "relative",
              marginRight: "8px",
            }}
          >
            🔔
            {unreadCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-6px",
                  right: "-6px",
                  backgroundColor: "#ef4444",
                  color: "#ffffff",
                  fontSize: "11px",
                  fontWeight: "700",
                  borderRadius: "999px",
                  padding: "1px 6px",
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {showDropdown && (
            <div
              style={{
                position: "absolute",
                top: "110%",
                right: "8px",
                width: "280px",
                backgroundColor: "#ffffff",
                border: "1px solid #cbd5e1",
                borderRadius: "10px",
                boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
                zIndex: 1000,
                padding: "12px",
              }}
            >
              <div
                style={{
                  fontWeight: "700",
                  fontSize: "14px",
                  color: "#0f172a",
                  marginBottom: "8px",
                  borderBottom: "1px solid #e2e8f0",
                  paddingBottom: "6px",
                }}
              >
                Notifications ({unreadCount} unread)
              </div>

              {latestNotifications.length === 0 ? (
                <p
                  style={{
                    fontSize: "13px",
                    color: "#64748b",
                    margin: "8px 0",
                  }}
                >
                  No notifications yet.
                </p>
              ) : (
                latestNotifications.map((n) => (
                  <div
                    key={n.notificationId}
                    style={{
                      padding: "8px",
                      marginBottom: "6px",
                      borderRadius: "6px",
                      backgroundColor: n.isRead ? "#f8fafc" : "#f0fdf4",
                      border: `1px solid ${n.isRead ? "#e2e8f0" : "#74d3a8"}`,
                      fontSize: "13px",
                      color: "#0f172a",
                    }}
                  >
                    <div style={{ fontWeight: n.isRead ? "400" : "600" }}>
                      {n.message}
                    </div>
                    <small style={{ color: "#64748b" }}>
                      {n.notificationType || "GENERAL"} •{" "}
                      {n.isRead ? "Read" : "Unread"}
                    </small>
                  </div>
                ))
              )}

              <Link
                to="/notifications"
                onClick={() => setShowDropdown(false)}
                style={{
                  display: "block",
                  textAlign: "center",
                  marginTop: "8px",
                  paddingTop: "6px",
                  borderTop: "1px solid #e2e8f0",
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "#15803d",
                  textDecoration: "none",
                }}
              >
                View All Notifications →
              </Link>
            </div>
          )}
        </div>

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