import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar";
import "./AdminDashboard.css";

function AdminUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Notification Modal State
  const [selectedUser, setSelectedUser] = useState(null);
  const [message, setMessage] = useState("");
  const [notificationType, setNotificationType] = useState("GENERAL");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");

  // View User Details Modal State
  const [viewUser, setViewUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    fetch("http://localhost:8081/api/admin/users", {
      method: "GET",
      headers: {
        Authorization: "Bearer " + token,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Could not load users.");
        }
        return res.json();
      })
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [navigate]);

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      roleFilter === "ALL" ||
      (u.role || "").toUpperCase() === roleFilter;

    return matchesSearch && matchesRole;
  });

  const openNotifyModal = (user) => {
    setSelectedUser(user);
    setMessage("");
    setNotificationType("GENERAL");
    setFeedback("");
  };

  const closeNotifyModal = () => {
    setSelectedUser(null);
    setMessage("");
    setFeedback("");
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setFeedback("Please enter a message.");
      return;
    }

    const token = localStorage.getItem("token");
    setSending(true);
    setFeedback("");

    try {
      const res = await fetch("http://localhost:8081/api/admin/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          recipientUserId: selectedUser.userId,
          message: message.trim(),
          notificationType,
        }),
      });

      if (res.ok) {
        setFeedback("Notification sent successfully!");
        setTimeout(() => {
          closeNotifyModal();
        }, 1000);
      } else {
        setFeedback("Failed to send notification.");
      }
    } catch {
      setFeedback("Could not connect to server.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="admin-page">
      <AdminNavbar />

      <main className="admin-content">
        <div className="page-header">
          <div>
            <p className="breadcrumb">MES IMCC / ADMINISTRATION</p>
            <h1 className="page-title">Users Management</h1>
            <p className="page-subtitle">
              View registered users and their lost/found report counts
            </p>
          </div>
        </div>

        <div className="panel" style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                flex: 1,
                minWidth: "220px",
                padding: "10px 12px",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
              }}
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{
                padding: "10px 12px",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
              }}
            >
              <option value="ALL">All Roles</option>
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
        </div>

        {loading && <p className="status-text">Loading users...</p>}
        {error && <p className="error-text">{error}</p>}

        <div className="panel">
          <div className="table-wrap">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Lost Reports</th>
                  <th>Found Reports</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-cell">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const isAdmin = (u.role || "").toUpperCase() === "ADMIN";
                    return (
                      <tr key={u.userId}>
                        <td className="bold">U-{u.userId}</td>
                        <td className="bold">{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.phone}</td>
                        <td>
                          <span
                            className={
                              isAdmin
                                ? "badge badge-pending"
                                : "badge badge-status"
                            }
                          >
                            {u.role}
                          </span>
                        </td>
                        <td>{isAdmin ? "—" : u.lostReportsCount}</td>
                        <td>{isAdmin ? "—" : u.foundReportsCount}</td>
                        <td
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setViewUser(u)}
                            style={{
                              background: "transparent",
                              border: "1px solid #cbd5e1",
                              color: "#0f172a",
                              borderRadius: "6px",
                              padding: "6px 10px",
                              fontSize: "13px",
                              fontWeight: "600",
                              cursor: "pointer",
                            }}
                          >
                            View
                          </button>

                          {/* {!isAdmin && (
                            <button
                              type="button"
                              onClick={() => openNotifyModal(u)}
                              style={{
                                backgroundColor: "#74d3a8",
                                color: "#0f172a",
                                border: "none",
                                borderRadius: "6px",
                                padding: "6px 12px",
                                fontSize: "13px",
                                fontWeight: "600",
                                cursor: "pointer",
                              }}
                            >
                              Notify
                            </button>
                          )} */}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Send Notification Modal */}
      {selectedUser && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000,
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              width: "100%",
              maxWidth: "440px",
              padding: "24px",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.18)",
            }}
          >
            <h2
              style={{
                margin: "0 0 6px",
                fontSize: "18px",
                color: "#0f172a",
              }}
            >
              Send Notification
            </h2>
            <p
              style={{
                margin: "0 0 16px",
                fontSize: "13px",
                color: "#64748b",
              }}
            >
              To: <strong>{selectedUser.name}</strong> ({selectedUser.email})
            </p>

            <form onSubmit={handleSendNotification}>
              <div style={{ marginBottom: "14px" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: "600",
                    color: "#334155",
                    marginBottom: "6px",
                  }}
                >
                  Notification Type
                </label>
                <select
                  value={notificationType}
                  onChange={(e) => setNotificationType(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 10px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    fontSize: "13px",
                  }}
                >
                  <option value="GENERAL">General</option>
                  <option value="MATCH_FOUND">Match Found</option>
                  <option value="STATUS_UPDATE">Status Update</option>
                </select>
              </div>

              <div style={{ marginBottom: "14px" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: "600",
                    color: "#334155",
                    marginBottom: "6px",
                  }}
                >
                  Message
                </label>
                <textarea
                  rows="4"
                  placeholder="Write a clear message for the student..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    fontSize: "13px",
                    resize: "vertical",
                  }}
                />
              </div>

              {feedback && (
                <p
                  style={{
                    fontSize: "13px",
                    marginBottom: "12px",
                    color: feedback.includes("successfully")
                      ? "#15803d"
                      : "#dc2626",
                    fontWeight: "600",
                  }}
                >
                  {feedback}
                </p>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                }}
              >
                <button
                  type="button"
                  onClick={closeNotifyModal}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    color: "#0f172a",
                    fontSize: "13px",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#74d3a8",
                    color: "#0f172a",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  {sending ? "Sending..." : "Send Notification"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View User Details Modal */}
      {viewUser && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000,
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              width: "100%",
              maxWidth: "400px",
              padding: "24px",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.18)",
            }}
          >
            <h2
              style={{
                margin: "0 0 12px",
                fontSize: "18px",
                color: "#0f172a",
              }}
            >
              User Details (U-{viewUser.userId})
            </h2>
            <div
              style={{
                fontSize: "14px",
                color: "#334155",
                lineHeight: "1.8",
              }}
            >
              <div>
                <strong>Name:</strong> {viewUser.name}
              </div>
              <div>
                <strong>Email:</strong> {viewUser.email}
              </div>
              <div>
                <strong>Phone:</strong> {viewUser.phone || "—"}
              </div>
              <div>
                <strong>Role:</strong> {viewUser.role}
              </div>
              {(viewUser.role || "").toUpperCase() !== "ADMIN" && (
                <>
                  <div>
                    <strong>Lost Reports:</strong> {viewUser.lostReportsCount}
                  </div>
                  <div>
                    <strong>Found Reports:</strong> {viewUser.foundReportsCount}
                  </div>
                </>
              )}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "18px",
              }}
            >
              <button
                type="button"
                onClick={() => setViewUser(null)}
                style={{
                  padding: "8px 14px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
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

export default AdminUsers;