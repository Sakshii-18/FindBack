import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MyFoundReports.css";

function MyFoundReports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMyReports = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                setError("You must be logged in to view your found reports.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch("http://localhost:8081/api/found-reports/my", {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    setReports(data);
                } else if (response.status === 401 || response.status === 403) {
                    setError("Session expired or unauthorized. Please log in again.");
                } else {
                    setError("Failed to load your found reports.");
                }
            } catch (err) {
                setError("Unable to connect to the server. Is the backend running?");
            } finally {
                setLoading(false);
            }
        };

        fetchMyReports();
    }, []);

    const formatDate = (dateStr) => {
        if (!dateStr) return "—";
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr;
        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    const getStatusBadge = (status) => {
        const normalized = (status || "open").toLowerCase();
        if (normalized === "under review" || normalized === "under_review") {
            return <span className="status-badge under-review">● Under Review</span>;
        }
        if (normalized === "resolved") {
            return <span className="status-badge resolved">● Resolved</span>;
        }
        return <span className="status-badge open">● Open</span>;
    };

    return (
        <div className="my-found-page">
            {/* Top Navbar */}
            <header className="fb-navbar">
                <div className="fb-brand">FindBack</div>
                <nav className="fb-nav-links">
                    <a href="/dashboard">Dashboard</a>
                    <a href="/my-lost-reports">Lost Reports</a>
                    <a href="/my-found-reports" className="active-pill">Found Reports</a>
                    <a href="/notifications">Notifications</a>
                </nav>
                <div className="fb-nav-actions">
                    <a href="/profile" className="fb-profile-link">Profile</a>
                    <button
                        type="button"
                        className="fb-logout-btn"
                        onClick={() => {
                            localStorage.removeItem("token");
                            navigate("/login");
                        }}
                    >
                        Logout
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="my-found-main">
                <a href="/dashboard" className="back-link">← Back to My Dashboard</a>

                <div className="page-header-row">
                    <div>
                        <h1 className="page-title">My Found Reports</h1>
                        <p className="page-subtitle">
                            View all found-document reports you have submitted
                        </p>
                    </div>
                    <button
                        type="button"
                        className="report-new-btn"
                        onClick={() => navigate("/report-found")}
                    >
                        + Report Found Document
                    </button>
                </div>

                <div className="reports-table-card">
                    {loading && <p className="table-message">Loading your reports...</p>}
                    {error && <p className="table-error">{error}</p>}

                    {!loading && !error && (
                        <>
                            <div className="table-wrapper">
                                <table className="reports-table">
                                    <thead>
                                        <tr>
                                            <th>Document Type</th>
                                            <th>Document Name</th>
                                            <th>Description</th>
                                            <th>Found Date</th>
                                            <th>Found Location</th>
                                            <th>Status</th>
                                            <th>Submitted On</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {reports.length === 0 ? (
                                            <tr>
                                                <td colSpan="7" className="empty-row">
                                                    No found-document reports submitted yet.
                                                </td>
                                            </tr>
                                        ) : (
                                            reports.map((report) => (
                                                <tr key={report.foundReportId}>
                                                    <td className="doc-type-cell">{report.documentType}</td>
                                                    <td className="doc-name-cell">{report.documentName}</td>
                                                    <td className="desc-cell">{report.description || "—"}</td>
                                                    <td className="date-cell">{formatDate(report.foundDate)}</td>
                                                    <td className="loc-cell">{report.foundLocation}</td>
                                                    <td>{getStatusBadge(report.status)}</td>
                                                    <td className="date-cell">{formatDate(report.createdAt)}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            <p className="reports-count">
                                Showing {reports.length} submitted {reports.length === 1 ? "report" : "reports"}
                            </p>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}

export default MyFoundReports;