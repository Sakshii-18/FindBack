import { useState } from "react";

export default function SendNotification() {
  const [recipientUserId, setRecipientUserId] = useState("1");
  const [notificationType, setNotificationType] = useState("MATCH_FOUND");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("");
    setError("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:8081/api/admin/notifications",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            recipientUserId: Number(recipientUserId),
            notificationType,
            message,
          }),
        },
      );

      if (response.ok) {
        setStatus("Notification sent successfully!");
        setMessage("");
      } else {
        const text = await response.text();
        setError(text || "Failed to send notification.");
      }
    } catch {
      setError("Server not reachable. Is Spring Boot running on port 8081?");
    }
  };

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "40px auto",
        padding: "24px",
        background: "#F8FAFC",
        border: "1px solid #CBD5E1",
        borderRadius: "10px",
      }}
    >
      <h2 style={{ marginTop: 0 }}>Send Notification</h2>

      {status && (
        <p style={{ color: "#15803D", fontWeight: "600" }}>{status}</p>
      )}
      {error && <p style={{ color: "#B91C1C", fontWeight: "600" }}>{error}</p>}

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
      >
        <label>
          Recipient User ID
          <input
            type="number"
            value={recipientUserId}
            onChange={(e) => setRecipientUserId(e.target.value)}
            required
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </label>

        <label>
          Notification Type
          <select
            value={notificationType}
            onChange={(e) => setNotificationType(e.target.value)}
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          >
            <option value="MATCH_FOUND">Match Found</option>
            <option value="STATUS_UPDATE">Status Update</option>
            <option value="GENERAL">General</option>
          </select>
        </label>

        <label>
          Message
          <textarea
            placeholder="Write a clear message for the student..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows="4"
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
          Send Notification
        </button>
      </form>
    </div>
  );
}
