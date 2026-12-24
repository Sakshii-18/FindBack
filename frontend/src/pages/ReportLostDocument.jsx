import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./ReportLostDocument.css";

export default function ReportLostDocument() {
  const [documentType, setDocumentType] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [description, setDescription] = useState("");
  const [lostDate, setLostDate] = useState("");
  const [lostLocation, setLostLocation] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const res = await fetch("http://localhost:8081/api/lost-reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          documentType,
          documentName,
          description,
          lostDate,
          lostLocation,
        }),
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.clear();
        navigate("/login");
        return;
      }

      if (res.ok) {
        setIsError(false);
        setMessage("Lost document report submitted successfully!");
        setDocumentType("");
        setDocumentName("");
        setDescription("");
        setLostDate("");
        setLostLocation("");
      } else {
        const text = await res.text();
        setIsError(true);
        setMessage(text || "Failed to submit lost report.");
      }
    } catch {
      setIsError(true);
      setMessage("Server not reachable. Is Spring Boot running on port 8081?");
    }
  };

  return (
    <div className="report-lost-page">
      <Navbar />

      <div className="rl-content">
        <Link to="/dashboard" className="rl-back-link">
          ← Back to My Dashboard
        </Link>

        <h2>Report a Lost Document</h2>
        <p className="rl-subtitle">
          Share details of your lost document so administrators can help look for matches
        </p>

        <div className="rl-card">
          {message && (
            <p className={`rl-message ${isError ? "rl-error" : "rl-success"}`}>
              {message}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div className="rl-row">
              <div className="rl-field">
                <label>Document Type</label>
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  required
                >
                  <option value="">Select a document type</option>
                  <option value="ID Card">ID Card</option>
                  <option value="Passport">Passport</option>
                  <option value="Driving License">Driving License</option>
                  <option value="Academic Certificate">Academic Certificate</option>
                  <option value="Other">Other</option>
                </select>
                <small className="rl-hint">
                  ID Card, Passport, Driving License, Academic Certificate, or Other
                </small>
              </div>

              <div className="rl-field">
                <label>Document Name</label>
                <input
                  type="text"
                  placeholder="e.g., College ID Card"
                  value={documentName}
                  onChange={(e) => setDocumentName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="rl-field">
              <label>Description</label>
              <textarea
                rows="4"
                placeholder="Describe what the document looks like and any distinguishing details."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
              <small className="rl-hint">
                Do not enter complete document numbers or sensitive personal details.
              </small>
            </div>

            <div className="rl-row">
              <div className="rl-field">
                <label>Lost Date</label>
                <input
                  type="date"
                  value={lostDate}
                  onChange={(e) => setLostDate(e.target.value)}
                  required
                />
                <small className="rl-hint">Select a date</small>
              </div>

              <div className="rl-field">
                <label>Lost Location</label>
                <input
                  type="text"
                  placeholder="e.g., Main Library, Campus Gate, or Bus Stand"
                  value={lostLocation}
                  onChange={(e) => setLostLocation(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="rl-actions">
              <button
                type="button"
                className="rl-btn-cancel"
                onClick={() => navigate("/dashboard")}
              >
                Cancel
              </button>
              <button type="submit" className="rl-btn-submit">
                Submit Lost Report
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}