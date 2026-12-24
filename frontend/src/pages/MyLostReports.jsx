import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./MyLostReports.css";

export default function MyLostReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchReports = async () => {
      try {
        const response = await fetch("http://localhost:8081/api/lost-reports/my", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.status === 401 || response.status === 403) {
          localStorage.clear();
          navigate("/login");
          return;
        }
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
  }, [navigate]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "resolved") return "mlr-badge mlr-resolved";
    if (s === "under review") return "mlr-badge mlr-review";
    return "mlr-badge mlr-open";
  };

  return (
    <div className="mlr-page">
      <Navbar />

      <div className="mlr-content">
        <Link to="/dashboard" className="mlr-back-link">
          ← Back to My Dashboard
        </Link>

        <div className="mlr-header">
          <div>
            <h2>My Lost Reports</h2>
            <p className="mlr-subtitle">
              View all lost-document reports you have submitted
            </p>
          </div>
          <Link to="/report-lost" className="mlr-btn-mint">
            + Report Lost Document
          </Link>
        </div>

        <div className="mlr-card">
          {loading && <p className="mlr-state-text">Loading your reports...</p>}
          {error && <p className="mlr-error-text">{error}</p>}

          {!loading && !error && reports.length === 0 && (
            <p className="mlr-state-text">
              You have not submitted any lost-document reports yet.
            </p>
          )}

          {!loading && !error && reports.length > 0 && (
            <>
              <div className="mlr-table-wrap">
                <table className="mlr-table">
                  <thead>
                    <tr>
                      <th>Document Type</th>
                      <th>Document Name</th>
                      <th>Description</th>
                      <th>Lost Date</th>
                      <th>Lost Location</th>
                      <th>Status</th>
                      <th>Submitted On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((report) => (
                      <tr key={report.lostReportId}>
                        <td>{report.documentType}</td>
                        <td className="mlr-doc-name">{report.documentName}</td>
                        <td className="mlr-desc">{report.description || "—"}</td>
                        <td>{formatDate(report.lostDate)}</td>
                        <td>{report.lostLocation}</td>
                        <td>
                          <span className={getStatusClass(report.status)}>
                            {report.status || "Open"}
                          </span>
                        </td>
                        <td>{formatDate(report.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mlr-footer">
                Showing {reports.length} submitted{" "}
                {reports.length === 1 ? "report" : "reports"}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}