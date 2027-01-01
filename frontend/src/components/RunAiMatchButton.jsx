import { useState } from "react";

export default function RunAiMatchButton({ onMatchesGenerated }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleRunMatch = async () => {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:8081/api/admin/matches/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to generate AI matches.");
      }

      setMessage(`${data.message} New suggestions found: ${data.newMatchesCount}`);
      if (onMatchesGenerated) {
        onMatchesGenerated(data);
      }
    } catch (err) {
      setError(err.message || "Something went wrong while running AI match check.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", gap: "8px" }}>
      <button
        onClick={handleRunMatch}
        disabled={loading}
        style={{
          backgroundColor: loading ? "#A7F3D0" : "#74D3A8",
          color: "#0F172A",
          border: "none",
          borderRadius: "8px",
          padding: "10px 18px",
          fontWeight: "600",
          fontSize: "14px",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "Running AI Match Check..." : "Run AI Match Check"}
      </button>

      {message && (
        <span style={{ color: "#166534", fontSize: "13px", fontWeight: "500" }}>
          {message}
        </span>
      )}

      {error && (
        <span style={{ color: "#B91C1C", fontSize: "13px", fontWeight: "500" }}>
          {error}
        </span>
      )}
    </div>
  );
}