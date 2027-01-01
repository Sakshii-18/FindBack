import AdminNavbar from "../components/AdminNavbar";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState({
    totalUsers: 0,
    totalLostReports: 0,
    totalFoundReports: 0,
    pendingMatchesCount: 0,
    recentReports: [],
    pendingMatches: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    fetch("http://localhost:8081/api/admin/dashboard", {
      method: "GET",
      headers: {
        Authorization: "Bearer " + token,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Could not load admin dashboard data.");
        }
        return res.json();
      })
      .then((data) => {
        setDashboardData(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [navigate]);

  return (
    <div className="admin-page">
      {/* Top Navbar */}
      <AdminNavbar />

      {/* Main Content */}
      <main className="admin-content">
        <div className="page-header">
          <div>
            <p className="breadcrumb">MES IMCC / ADMINISTRATION</p>
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="page-subtitle">
              Overview of users, document reports, and AI match suggestions at
              MES IMCC
            </p>
          </div>

          {/* <div className="header-actions">
            <button
              className="btn-outline"
              onClick={() => navigate("/admin/reports")}
            >
              View All Reports
            </button>
            <button
              className="btn-primary"
              onClick={() => navigate("/admin/notifications")}
            >
              Send Notification
            </button>
          </div> */}
        </div>

        {loading && <p className="status-text">Loading dashboard...</p>}
        {error && <p className="error-text">{error}</p>}

        {/* 4 Stat Cards */}
        <section className="stats-grid">
          <div className="stat-card">
            <div>
              <p className="stat-label">Total Users</p>
              <h2 className="stat-value">{dashboardData.totalUsers}</h2>
            </div>
            <div className="stat-icon blue">U</div>
          </div>

          <div className="stat-card">
            <div>
              <p className="stat-label">Lost Reports</p>
              <h2 className="stat-value">{dashboardData.totalLostReports}</h2>
            </div>
            <div className="stat-icon red">L</div>
          </div>

          <div className="stat-card">
            <div>
              <p className="stat-label">Found Reports</p>
              <h2 className="stat-value">{dashboardData.totalFoundReports}</h2>
            </div>
            <div className="stat-icon purple">F</div>
          </div>

          <div className="stat-card">
            <div>
              <p className="stat-label">Pending AI Matches</p>
              <h2 className="stat-value">
                {dashboardData.pendingMatchesCount}
              </h2>
            </div>
            <div className="stat-icon green">AI</div>
          </div>
        </section>

        {/* Bottom 2-Column Layout */}
        <section className="dashboard-grid">
          {/* Recent Reports Table */}
          <div className="panel">
            <div className="panel-header">
              <div>
                <h3>Recent Reports</h3>
                <p>Latest lost and found document reports</p>
              </div>
              <button
                className="link-btn"
                onClick={() => navigate("/admin/reports")}
              >
                View All →
              </button>
            </div>

            <div className="table-wrap">
              <table className="reports-table">
                <thead>
                  <tr>
                    <th>Report ID</th>
                    <th>Type</th>
                    <th>Document Name</th>
                    <th>Reporter</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recentReports.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="empty-cell">
                        No reports found yet.
                      </td>
                    </tr>
                  ) : (
                    dashboardData.recentReports.map((report) => (
                      <tr key={report.reportId}>
                        <td className="bold">{report.reportId}</td>
                        <td>
                          <span
                            className={
                              report.type === "Lost"
                                ? "badge badge-lost"
                                : "badge badge-found"
                            }
                          >
                            {report.type}
                          </span>
                        </td>
                        <td className="bold">{report.documentName}</td>
                        <td>{report.reporterName}</td>
                        <td>{report.location}</td>
                        <td>
                          <span className="badge badge-status">
                            {report.status}
                          </span>
                        </td>
                        <td>
                          <button
                            className="link-btn"
                            onClick={() => setSelectedReport(report)}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pending AI Matches Panel */}
          <div className="panel">
            <div className="panel-header">
              <div>
                <h3>Pending AI Matches</h3>
                <p>Suggested pairs awaiting review</p>
              </div>
              <span className="badge badge-pending">
                {dashboardData.pendingMatchesCount} pending
              </span>
            </div>

            <div className="matches-list">
              {dashboardData.pendingMatches.length === 0 ? (
                <p className="empty-matches">
                  No pending AI matches right now.
                </p>
              ) : (
                dashboardData.pendingMatches.map((match) => (
                  <div className="match-card" key={match.matchId}>
                    <div className="match-top">
                      <span className="bold">{match.documentName}</span>
                      <span className="badge badge-pending">
                        {match.matchScore}% match
                      </span>
                    </div>

                    <div className="match-middle">
                      <div>
                        <span className="badge badge-lost">
                          {match.lostReportCode}
                        </span>
                        <span className="arrow">→</span>
                        <span className="badge badge-found">
                          {match.foundReportCode}
                        </span>
                      </div>
                      <button
                        className="link-btn"
                        onClick={() => navigate("/admin/matches")}
                      >
                        Review
                      </button>
                    </div>

                    <p className="match-note">{match.explanation}</p>
                  </div>
                ))
              )}
            </div>

            <p className="ai-footer-note">
              AI suggestions require admin review before notifying users.
            </p>
            <button
              className="btn-outline full-width"
              onClick={() => navigate("/admin/matches")}
            >
              View All Matches →
            </button>
          </div>
        </section>
      </main>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div
          onClick={() => setSelectedReport(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#ffffff",
              borderRadius: "12px",
              padding: "24px",
              width: "90%",
              maxWidth: "460px",
              boxShadow: "0 20px 40px rgba(0, 0, 0, 0.15)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <h3 style={{ margin: 0 }}>
                Report Details ({selectedReport.reportId})
              </h3>
              <button
                onClick={() => setSelectedReport(null)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "20px",
                  cursor: "pointer",
                  color: "#64748b",
                }}
              >
                ×
              </button>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                fontSize: "14px",
                color: "#1e293b",
              }}
            >
              <div>
                <strong>Type:</strong>{" "}
                <span
                  className={
                    selectedReport.type === "Lost"
                      ? "badge badge-lost"
                      : "badge badge-found"
                  }
                >
                  {selectedReport.type}
                </span>
              </div>
              <div>
                <strong>Document Name:</strong> {selectedReport.documentName}
              </div>
              <div>
                <strong>Reporter:</strong> {selectedReport.reporterName || "—"}
              </div>
              <div>
                <strong>Location:</strong> {selectedReport.location || "—"}
              </div>
              <div>
                <strong>Status:</strong>{" "}
                <span className="badge badge-status">
                  {selectedReport.status}
                </span>
              </div>
              {selectedReport.reportDate && (
                <div>
                  <strong>Date:</strong> {selectedReport.reportDate}
                </div>
              )}
              {selectedReport.description && (
                <div>
                  <strong>Description:</strong> {selectedReport.description}
                </div>
              )}
            </div>

            <div style={{ marginTop: "20px", textAlign: "right" }}>
              <button
                className="btn-primary"
                onClick={() => setSelectedReport(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="admin-footer">
        <span>FindBack / MES IMCC</span>
        <span>Lost and Found Document Reporting Platform</span>
      </footer>
    </div>
  );
}

export default AdminDashboard;