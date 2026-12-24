import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./UserDashboard.css";

export default function UserDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    fetch("http://localhost:8081/api/dashboard/user", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401 || res.status === 403) {
          localStorage.clear();
          navigate("/login");
          return null;
        }
        return res.json();
      })
      .then((result) => {
        if (result) setData(result);
      })
      .catch(() => setError("Could not load dashboard."));
  }, [navigate]);

  const recentReports = data?.recentReports || [];
  const recentNotifications = data?.recentNotifications || [];

  const getStatusClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "resolved" || s === "closed") return "status-text status-closed";
    if (s === "under review") return "status-text status-review";
    return "status-text status-open";
  };

  return (
    <div className="dashboard-page">
      <Navbar />

      <div className="dashboard-container">
        {/* Header Row */}
        <div className="dashboard-header">
          <div>
            <h2>Welcome back{data?.name ? `, ${data.name}` : ""}</h2>
            <p className="dashboard-subtitle">
              Track your submitted lost and found document reports
            </p>
          </div>
          <div className="header-buttons">
            <Link to="/report-lost" className="btn-primary">
              + Report Lost Document
            </Link>
            <Link to="/report-found" className="btn-secondary">
              + Report Found Document
            </Link>
          </div>
        </div>

        {error && <p className="error-message">{error}</p>}
        {!data && !error && <p className="loading-message">Loading dashboard...</p>}

        {data && (
          <>
            {/* 3 Stat Cards */}
            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-details">
                  <span className="stat-label">My Lost Reports</span>
                  <span className="stat-number">
                    {data.lostReportsCount ?? 0}
                  </span>
                </div>
                <span className="stat-icon icon-orange" aria-hidden="true">
                  📄
                </span>
              </div>

              <div className="stat-card">
                <div className="stat-details">
                  <span className="stat-label">My Found Reports</span>
                  <span className="stat-number">
                    {data.foundReportsCount ?? 0}
                  </span>
                </div>
                <span className="stat-icon icon-green" aria-hidden="true">
                  📄
                </span>
              </div>

              <div className="stat-card">
                <div className="stat-details">
                  <span className="stat-label">Unread Notifications</span>
                  <span className="stat-number">
                    {data.unreadNotificationsCount ?? 0}
                  </span>
                </div>
                <span className="stat-icon icon-blue" aria-hidden="true">
                  🔔
                </span>
              </div>
            </div>

            {/* Bottom 2-Column Section */}
            <div className="dashboard-grid">
              {/* Left: My Recent Reports */}
              <div className="panel-card">
                <div className="panel-header">
                  <h3>My Recent Reports</h3>
                  <p>Your latest lost and found document submissions</p>
                </div>

                <div className="table-wrapper">
                  <table className="reports-table">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Document Type</th>
                        <th>Document Name</th>
                        <th>Date</th>
                        <th>Location</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentReports.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="empty-state">
                            No recent reports yet.
                          </td>
                        </tr>
                      ) : (
                        recentReports.map((r, idx) => (
                          <tr key={r.id || idx}>
                            <td>
                              <span
                                className={`type-badge ${
                                  (r.type || "").toLowerCase() === "found"
                                    ? "badge-found"
                                    : "badge-lost"
                                }`}
                              >
                                {r.type || "Lost"}
                              </span>
                            </td>
                            <td>{r.documentType}</td>
                            <td className="document-name">{r.documentName}</td>
                            <td>{r.date}</td>
                            <td>{r.location}</td>
                            <td>
                              <span className={getStatusClass(r.status)}>
                                {r.status || "Open"}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="panel-footer">
                  <Link to="/my-lost-reports" className="footer-link">
                    View All Lost →
                  </Link>
                  <Link to="/my-found-reports" className="footer-link">
                    View All Found →
                  </Link>
                </div>
              </div>

              {/* Right: Recent Notifications */}
              <div className="panel-card">
                <div className="panel-header">
                  <h3>Recent Notifications</h3>
                  <p>Updates from the FindBack admin team</p>
                </div>

                <div className="notifications-list">
                  {recentNotifications.length === 0 ? (
                    <p className="empty-state">No notifications yet.</p>
                  ) : (
                    recentNotifications.map((n, idx) => (
                      <div key={n.id || idx} className="notification-item">
                        <div className="notification-header">
                          <span className="notification-title">{n.title}</span>
                          {!n.read && <span className="unread-dot" />}
                        </div>
                        <p className="notification-message">{n.message}</p>
                        <span className="notification-date">{n.createdAt}</span>
                      </div>
                    ))
                  )}
                </div>

                <div className="panel-footer">
                  <Link to="/notifications" className="footer-link">
                    View All Notifications →
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}