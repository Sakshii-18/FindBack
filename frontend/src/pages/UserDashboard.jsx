import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link, useNavigate } from "react-router-dom";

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
      .then((result) => setData(result))
      .catch(() => setError("Could not load dashboard."));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

 return (
    <div>
      <h2>Welcome{data?.name ? `, ${data.name}` : ""}</h2>
      <button onClick={handleLogout}>Logout</button>

      {error && <p>{error}</p>}
      {!data && !error && <p>Loading...</p>}

      {data && (
        <div>
          <p>Lost Reports: {data.lostReportsCount}</p>
          <p>Found Reports: {data.foundReportsCount}</p>
          <p>Unread Notifications: {data.unreadNotificationsCount}</p>

          <nav>
            <Link to="/report-lost">Report Lost</Link> |{" "}
            <Link to="/my-lost-reports">My Lost Reports</Link> |{" "}
            <Link to="/profile">Profile</Link> |{" "}
            <Link to="/notifications">Notifications</Link>
          </nav>
        </div>
      )}
    </div>
  );
}