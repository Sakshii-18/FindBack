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
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-cell">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.userId}>
                      <td className="bold">U-{u.userId}</td>
                      <td className="bold">{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.phone}</td>
                      <td>
                        <span
                          className={
                            (u.role || "").toUpperCase() === "ADMIN"
                              ? "badge badge-pending"
                              : "badge badge-status"
                          }
                        >
                          {u.role}
                        </span>
                      </td>
                      <td>
                        {(u.role || "").toUpperCase() === "ADMIN"
                          ? "—"
                          : u.lostReportsCount}
                      </td>
                      <td>
                        {(u.role || "").toUpperCase() === "ADMIN"
                          ? "—"
                          : u.foundReportsCount}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <footer className="admin-footer">
        <span>FindBack / MES IMCC</span>
        <span>Lost and Found Document Reporting Platform</span>
      </footer>
    </div>
  );
}

export default AdminUsers;