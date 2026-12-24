import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Profile.css";

export default function Profile() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("USER");
  const [infoMessage, setInfoMessage] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    fetch("http://localhost:8081/api/profile", {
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
      .then((data) => {
        if (data) {
          setName(data.name || "");
          setPhone(data.phone || "");
          setEmail(data.email || "");
          setRole(data.role || "USER");
        }
      })
      .catch(() => setInfoMessage("Could not load profile."));
  }, [navigate]);

  const handleInfoSave = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    try {
      const res = await fetch("http://localhost:8081/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, phone }),
      });

      if (res.ok) {
        setInfoMessage("Profile updated!");
      } else {
        setInfoMessage("Failed to update profile.");
      }
    } catch {
      setInfoMessage("Server not reachable.");
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordMessage("New passwords do not match.");
      return;
    }

    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:8081/api/profile/password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const text = await res.text();
      setPasswordMessage(text);

      if (res.ok) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      setPasswordMessage("Server not reachable.");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="profile-page">
      <nav className="navbar">
        <span className="logo">FindBack</span>

        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/lost-reports">Lost Reports</Link>
          <Link to="/found-reports">Found Reports</Link>
          <Link to="/notifications">Notifications</Link>
        </div>

        <div className="nav-actions">
          <button className="btn-profile">Profile</button>
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="profile-content">
        <h2>My Profile</h2>
        <p className="subtitle">View and update your account details</p>

        <div className="card">
          <div className="card-header">
            <h3>Account Information</h3>
            <span className="member-info">
              <span className="role-badge">{role}</span> Member since: Dec 2025
            </span>
          </div>

          {infoMessage && <p className="message">{infoMessage}</p>}

          <form onSubmit={handleInfoSave}>
            <div className="row">
              <div className="field">
                <label>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label>Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label>Email Address</label>
              <input type="email" value={email} disabled />
              <small className="hint">Email cannot be changed</small>
            </div>

            <div className="btn-right">
              <button type="submit" className="btn-mint">
                Save Changes
              </button>
            </div>
          </form>
        </div>

        {/* Card 2: Change Password */}
        <div className="card">
          <h3>Change Password</h3>
          {passwordMessage && <p className="message">{passwordMessage}</p>}

          <form onSubmit={handlePasswordSave}>
            <div className="field">
              <label>Current Password</label>
              <input
                type="password"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="row">
              <div className="field">
                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="btn-right">
              <button type="submit" className="btn-mint">
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}