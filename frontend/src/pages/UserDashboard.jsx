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

  return (
    <div className="ud-page">
      <Navbar />

      <div className="ud-content">
        <div className="ud-header">
          <div>
            <h2>Welcome{data?.name ? `, ${data.name}` : ""}</h2>
            <p className="ud-subtitle">
              Track your lost and found document reports and stay updated
            </p>
          </div>
          <Link to="/report-lost" className="ud-btn-mint">
            + Report Lost Document
          </Link>
        </div>

        {error && <p className="ud-error">{error}</p>}
        {!data && !error && <p className="ud-loading">Loading dashboard...</p>}

        {data && (
          <>
            <div className="ud-stats-grid">
              <div className="ud-stat-card">
                <span className="ud-stat-label">Lost Reports</span>
                <span className="ud-stat-value">{data.lostReportsCount}</span>
                <Link to="/my-lost-reports" className="ud-stat-link">
                  View my lost reports →
                </Link>
              </div>

              <div className="ud-stat-card">
                <span className="ud-stat-label">Found Reports</span>
                <span className="ud-stat-value">{data.foundReportsCount}</span>
                <Link to="/my-found-reports" className="ud-stat-link">
                  View my found reports →
                </Link>
              </div>

              <div className="ud-stat-card">
                <span className="ud-stat-label">Unread Notifications</span>
                <span className="ud-stat-value">
                  {data.unreadNotificationsCount}
                </span>
                <Link to="/notifications" className="ud-stat-link">
                  View notifications →
                </Link>
              </div>
            </div>

            <div className="ud-actions-card">
              <h3>Quick Actions</h3>
              <div className="ud-actions-grid">
                <Link to="/report-lost" className="ud-action-btn">
                  Report Lost Document
                </Link>
                <Link to="/my-lost-reports" className="ud-action-btn">
                  My Lost Reports
                </Link>
                <Link to="/profile" className="ud-action-btn">
                  Manage Profile
                </Link>
                <Link to="/notifications" className="ud-action-btn">
                  Notifications
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}