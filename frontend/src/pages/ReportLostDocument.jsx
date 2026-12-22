import { useState } from "react";
import { Link } from "react-router-dom";

export default function ReportLostDocument() {
  const [documentType, setDocumentType] = useState("ID Card");
  const [documentName, setDocumentName] = useState("");
  const [description, setDescription] = useState("");
  const [lostDate, setLostDate] = useState("");
  const [lostLocation, setLostLocation] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "http://localhost:8081/api/lost-reports?userId=1",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            documentType,
            documentName,
            description,
            lostDate,
            lostLocation,
          }),
        }
      );

      if (response.ok) {
        setMessage("Lost document report submitted successfully!");
        setDocumentName("");
        setDescription("");
        setLostDate("");
        setLostLocation("");
      } else {
        const text = await response.text();
        setError(text || "Failed to submit report.");
      }
    } catch {
      setError("Server not reachable. Is Spring Boot running on port 8081?");
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "40px auto", padding: "24px", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: "10px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h2 style={{ margin: 0 }}>Report Lost Document</h2>
        <Link to="/my-lost-reports" style={{ color: "#1E3A8A", textDecoration: "none", fontWeight: "600" }}>
          My Lost Reports →
        </Link>
      </div>

      <p style={{ fontSize: "13px", color: "#64748B", marginBottom: "16px" }}>
        Privacy note: Please do not include full document numbers (like Aadhaar, PAN, or Passport numbers) in the description.
      </p>

      {message && <p style={{ color: "#15803D", fontWeight: "600" }}>{message}</p>}
      {error && <p style={{ color: "#B91C1C", fontWeight: "600" }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <label>
          Document Type
          <select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
            required
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          >
            <option value="ID Card">ID Card</option>
            <option value="Passport">Passport</option>
            <option value="Driving License">Driving License</option>
            <option value="Academic Certificate">Academic Certificate</option>
            <option value="Other">Other</option>
          </select>
        </label>

        <label>
          Document Name
          <input
            type="text"
            placeholder="e.g., IMCC Student ID"
            value={documentName}
            onChange={(e) => setDocumentName(e.target.value)}
            required
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </label>

        <label>
          Description
          <textarea
            placeholder="Color, lanyard, cover, or any identifying detail"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="3"
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </label>

        <label>
          Lost Date
          <input
            type="date"
            value={lostDate}
            onChange={(e) => setLostDate(e.target.value)}
            required
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </label>

        <label>
          Lost Location
          <input
            type="text"
            placeholder="e.g., IMCC Library"
            value={lostLocation}
            onChange={(e) => setLostLocation(e.target.value)}
            required
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </label>

        <button
          type="submit"
          style={{
            marginTop: "8px",
            padding: "10px",
            background: "#74D3A8",
            color: "#0F172A",
            fontWeight: "700",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Submit Lost Report
        </button>
      </form>
    </div>
  );
}