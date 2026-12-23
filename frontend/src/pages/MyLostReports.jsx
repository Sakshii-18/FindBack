import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function MyLostReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await fetch(
          "http://localhost:8081/api/lost-reports/my?userId=1"
        );
        if (!response.ok) {
          throw new Error("Failed to load lost reports.");
        }
        const data = await response.json();
        setReports(data);
      } catch {
        setError("Could not load reports. Is Spring Boot running on port 8081?");
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const getStatusStyle = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "resolved") return { background: "#DCFCE7", color: "#166534" };
    if (s === "under review") return { background: "#FEF3C7", color: "#92400E" };
    return { background: "#DBEAFE", color: "#1E40AF" }; // open
  };

  return (
    <div style={{ maxWidth: "1000px", margin: "40px auto", padding: "24px", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: "10px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h2 style={{ margin: 0 }}>My Lost Reports</h2>
        <Link
          to="/report-lost"
          style={{
            background: "#74D3A8",
            color: "#0F172A",
            padding: "8px 14px",
            borderRadius: "6px",
            textDecoration: "none",
            fontWeight: "700",
          }}
        >
          + Report Lost Document
        </Link>
      </div>

      {loading && <p>Loading your reports...</p>}
      {error && <p style={{ color: "#B91C1C", fontWeight: "600" }}>{error}</p>}

      {!loading && !error && reports.length === 0 && (
        <p style={{ color: "#64748B" }}>You have not submitted any lost-document reports yet.</p>
      )}

      {!loading && !error && reports.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", background: "#FFFFFF" }}>
            <thead>
              <tr style={{ background: "#F1F5F9", textAlign: "left" }}>
                <th style={{ padding: "10px", borderBottom: "1px solid #CBD5E1" }}>ID</th>
                <th style={{ padding: "10px", borderBottom: "1px solid #CBD5E1" }}>Document Type</th>
                <th style={{ padding: "10px", borderBottom: "1px solid #CBD5E1" }}>Document Name</th>
                <th style={{ padding: "10px", borderBottom: "1px solid #CBD5E1" }}>Lost Date</th>
                <th style={{ padding: "10px", borderBottom: "1px solid #CBD5E1" }}>Location</th>
                <th style={{ padding: "10px", borderBottom: "1px solid #CBD5E1" }}>Status</th>
                <th style={{ padding: "10px", borderBottom: "1px solid #CBD5E1" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report.lostReportId} style={{ borderBottom: "1px solid #E2E8F0" }}>
                  <td style={{ padding: "10px" }}>L-{report.lostReportId}</td>
                  <td style={{ padding: "10px" }}>{report.documentType}</td>
                  <td style={{ padding: "10px" }}>{report.documentName}</td>
                  <td style={{ padding: "10px" }}>{report.lostDate}</td>
                  <td style={{ padding: "10px" }}>{report.lostLocation}</td>
                  <td style={{ padding: "10px" }}>
                    <span
                      style={{
                        ...getStatusStyle(report.status),
                        padding: "4px 10px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: "600",
                        textTransform: "capitalize",
                      }}
                    >
                      {report.status}
                    </span>
                  </td>
                  <td style={{ padding: "10px" }}>
                    <button
                      onClick={() => setSelectedReport(report)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#1E3A8A",
                        cursor: "pointer",
                        fontWeight: "600",
                      }}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedReport && (
        <div style={{ marginTop: "20px", padding: "16px", background: "#FFFFFF", border: "1px solid #CBD5E1", borderRadius: "8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0 }}>Report L-{selectedReport.lostReportId} Details</h3>
            <button onClick={() => setSelectedReport(null)} style={{ cursor: "pointer" }}>
              Close
            </button>
          </div>
          <p><strong>Document Type:</strong> {selectedReport.documentType}</p>
          <p><strong>Document Name:</strong> {selectedReport.documentName}</p>
          <p><strong>Description:</strong> {selectedReport.description || "—"}</p>
          <p><strong>Lost Date:</strong> {selectedReport.lostDate}</p>
          <p><strong>Lost Location:</strong> {selectedReport.lostLocation}</p>
          <p><strong>Status:</strong> {selectedReport.status}</p>
        </div>
      )}
    </div>
  );
}