import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";

export default function ViewNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    setError("");
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        "http://localhost:8081/api/notifications/my",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
      } else {
        setError("Failed to load notifications.");
      }
    } catch {
      setError("Server not reachable. Is Spring Boot running on port 8081?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `http://localhost:8081/api/notifications/${id}/read`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (response.ok) {
        setNotifications((prev) =>
          prev.map((n) =>
            n.notificationId === id ? { ...n, isRead: true } : n,
          ),
        );
      }
    } catch {
      setError("Could not update notification status.");
    }
  };

  return (
    <div>
      <Navbar />
      <div style={{ maxWidth: "700px", margin: "40px auto", padding: "24px" }}>
        <h2 style={{ marginTop: 0 }}>My Notifications</h2>

        {loading && <p>Loading notifications...</p>}
        {error && <p style={{ color: "#B91C1C", fontWeight: "600" }}>{error}</p>}

        {!loading && !error && notifications.length === 0 && (
          <p style={{ color: "#64748B" }}>No notifications yet.</p>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {notifications.map((n) => (
            <div
              key={n.notificationId}
              style={{
                padding: "16px",
                background: n.isRead ? "#FFFFFF" : "#F0FDF4",
                border: `1px solid ${n.isRead ? "#CBD5E1" : "#74D3A8"}`,
                borderRadius: "8px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "16px",
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: "700",
                    padding: "2px 8px",
                    borderRadius: "999px",
                    background: "#E2E8F0",
                    color: "#0F172A",
                  }}
                >
                  {n.notificationType || "GENERAL"}
                </span>
                <p style={{ margin: "8px 0 4px", color: "#0F172A" }}>
                  {n.message}
                </p>
                <small style={{ color: "#64748B" }}>
                  {n.isRead ? "Read" : "Unread"}
                </small>
              </div>

              {!n.isRead && (
                <button
                  onClick={() => markAsRead(n.notificationId)}
                  style={{
                    padding: "6px 12px",
                    background: "#74D3A8",
                    color: "#0F172A",
                    fontWeight: "600",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Mark as Read
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}