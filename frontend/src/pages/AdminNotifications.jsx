import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar";
import "./AdminDashboard.css";

function AdminNotifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    fetch("http://localhost:8081/api/admin/notifications", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load notifications");
        return res.json();
      })
      .then((data) => {
        setNotifications(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setError("Could not load sent notifications. Check backend endpoint GET /api/admin/notifications.");
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  return (
    <div className="admin-page">
      <AdminNavbar />

      <main className="admin-content">
        <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p className="breadcrumb">MES IMCC / ADMINISTRATION</p>
            <h1 className="page-title">Notifications</h1>
            <p className="page-subtitle">History of all notifications sent to users</p>
          </div>
          <button
            className="btn-primary"
            onClick={() => navigate("/send-notification")}
          >
            + Send New Notification
          </button>
        </div>

        <div className="panel">
          {loading && <p>Loading notifications...</p>}
          {error && <p style={{ color: "#b91c1c", fontWeight: "600" }}>{error}</p>}

          {!loading && !error && notifications.length === 0 && (
            <p style={{ color: "#64748b" }}>No notifications sent yet.</p>
          )}

          {!loading && !error && notifications.length > 0 && (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid #e2e8f0" }}>
                  <th style={{ padding: "12px 8px" }}>Recipient</th>
                  <th style={{ padding: "12px 8px" }}>Type</th>
                  <th style={{ padding: "12px 8px" }}>Message</th>
                  <th style={{ padding: "12px 8px" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map((n) => (
                  <tr key={n.notificationId} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "12px 8px" }}>
                      {n.recipient ? `${n.recipient.name} (${n.recipient.email})` : "User"}
                    </td>
                    <td style={{ padding: "12px 8px" }}>{n.notificationType}</td>
                    <td style={{ padding: "12px 8px" }}>{n.message}</td>
                    <td style={{ padding: "12px 8px" }}>
                      <span
                        style={{
                          padding: "4px 10px",
                          borderRadius: "999px",
                          fontSize: "12px",
                          fontWeight: "600",
                          background: n.isRead ? "#dcfce7" : "#fef3c7",
                          color: n.isRead ? "#166534" : "#92400e",
                        }}
                      >
                        {n.isRead ? "Read" : "Unread"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      <footer className="admin-footer">
        <span>FindBack / MES IMCC</span>
        <span>Lost and Found Document Reporting Platform</span>
      </footer>
    </div>
  );
}

export default AdminNotifications;