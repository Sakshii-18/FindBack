import { useEffect, useState } from "react";
import "./AllReports.css";
import AdminNavbar from "../components/AdminNavbar";

function AllReports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Filter states
    const [keyword, setKeyword] = useState("");
    const [type, setType] = useState("");
    const [documentType, setDocumentType] = useState("");
    const [status, setStatus] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    // Modal states
    const [selectedReport, setSelectedReport] = useState(null);
    const [newStatus, setNewStatus] = useState("open");
    const [saving, setSaving] = useState(false);

    const fetchReports = async (customParams = null) => {
        setLoading(true);
        setError("");

        const f = customParams || {
            keyword,
            type,
            documentType,
            status,
            fromDate,
            toDate,
        };

        const params = new URLSearchParams();
        if (f.keyword.trim()) params.append("keyword", f.keyword.trim());
        if (f.type) params.append("type", f.type);
        if (f.documentType) params.append("documentType", f.documentType);
        if (f.status) params.append("status", f.status);
        if (f.fromDate) params.append("fromDate", f.fromDate);
        if (f.toDate) params.append("toDate", f.toDate);

        const queryString = params.toString();
        const url = `http://localhost:8081/api/admin/reports/search${
            queryString ? `?${queryString}` : ""
        }`;

        try {
            const token = localStorage.getItem("token");
            const response = await fetch(url, {
                method: "GET",
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });

            if (response.ok) {
                const data = await response.json();
                setReports(data);
            } else if (response.status === 401 || response.status === 403) {
                setError("Unauthorized. Please log in as Admin.");
            } else {
                setError("Failed to load reports.");
            }
        } catch (err) {
            setError("Unable to connect to the server. Is the backend running?");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    const handleApplyFilters = (e) => {
        e.preventDefault();
        fetchReports();
    };

    const handleClearFilters = () => {
        setKeyword("");
        setType("");
        setDocumentType("");
        setStatus("");
        setFromDate("");
        setToDate("");
        fetchReports({
            keyword: "",
            type: "",
            documentType: "",
            status: "",
            fromDate: "",
            toDate: "",
        });
    };

    const openModal = (report) => {
        setSelectedReport(report);
        setNewStatus((report.status || "open").toLowerCase());
    };

    const closeModal = () => setSelectedReport(null);

    const handleSaveStatus = async () => {
        if (!selectedReport) return;
        setSaving(true);

        const reportType = selectedReport.reportType.toLowerCase();
        const url = `http://localhost:8081/api/admin/reports/${reportType}/${selectedReport.reportId}/status`;

        try {
            const token = localStorage.getItem("token");
            const response = await fetch(url, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ status: newStatus }),
            });

            if (response.ok) {
                const updated = await response.json();
                setReports((prev) =>
                    prev.map((r) =>
                        r.reportId === updated.reportId &&
                        r.reportType === updated.reportType
                            ? updated
                            : r
                    )
                );
                closeModal();
            } else {
                alert("Failed to update status.");
            }
        } catch (err) {
            alert("Unable to connect to the server.");
        } finally {
            setSaving(false);
        }
    };

    const formatReportId = (report) => {
        const prefix = report.reportType === "LOST" ? "L" : "F";
        return `${prefix}-${report.reportId}`;
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return "—";
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    const getStatusBadge = (s) => {
        const normalized = (s || "open").toLowerCase();
        if (normalized === "under review" || normalized === "under_review") {
            return <span className="ar-status-badge under-review">● Under Review</span>;
        }
        if (normalized === "resolved") {
            return <span className="ar-status-badge resolved">● Resolved</span>;
        }
        return <span className="ar-status-badge open">● Open</span>;
    };

    return (
        <div className="all-reports-page">
            <AdminNavbar />
            <main className="ar-main">
                {/* Page Header */}
                <div className="ar-header">
                    <h1 className="ar-title">Reports</h1>
                    <p className="ar-subtitle">
                        Search and filter lost and found document reports at MES IMCC
                    </p>
                </div>

                {/* Filter Card */}
                <form className="ar-filter-card" onSubmit={handleApplyFilters}>
                    <div className="ar-filter-row-top">
                        <div className="ar-field">
                            <label>Search</label>
                            <div className="ar-search-input-wrap">
                                <span className="ar-search-icon">🔍</span>
                                <input
                                    type="text"
                                    placeholder="Search by document name, description, or location..."
                                    value={keyword}
                                    onChange={(e) => setKeyword(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="ar-field">
                            <label>Report Type</label>
                            <select value={type} onChange={(e) => setType(e.target.value)}>
                                <option value="">All Reports</option>
                                <option value="LOST">Lost</option>
                                <option value="FOUND">Found</option>
                            </select>
                        </div>

                        <div className="ar-field">
                            <label>Document Type</label>
                            <select
                                value={documentType}
                                onChange={(e) => setDocumentType(e.target.value)}
                            >
                                <option value="">All Types</option>
                                <option value="ID Card">ID Card</option>
                                <option value="Library Card">Library Card</option>
                                <option value="Academic Certificate">Academic Certificate</option>
                                <option value="Hall Ticket">Hall Ticket</option>
                                <option value="Aadhaar Card">Aadhaar Card</option>
                                <option value="PAN Card">PAN Card</option>
                                <option value="Passport">Passport</option>
                                <option value="Driving License">Driving License</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="ar-filter-row-bottom">
                        <div className="ar-field">
                            <label>Status</label>
                            <select value={status} onChange={(e) => setStatus(e.target.value)}>
                                <option value="">All Statuses</option>
                                <option value="open">Open</option>
                                <option value="under review">Under Review</option>
                                <option value="resolved">Resolved</option>
                            </select>
                        </div>

                        <div className="ar-field">
                            <label>From Date</label>
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                            />
                        </div>

                        <div className="ar-field">
                            <label>To Date</label>
                            <input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                            />
                        </div>

                        <div className="ar-filter-actions">
                            <button
                                type="button"
                                className="ar-btn-secondary"
                                onClick={handleClearFilters}
                            >
                                Clear Filters
                            </button>
                            <button type="submit" className="ar-btn-primary">
                                Apply Filters
                            </button>
                        </div>
                    </div>
                </form>

                {/* Results Card */}
                <div className="ar-table-card">
                    <div className="ar-results-header">
                        <h2 className="ar-results-title">Report Results</h2>
                        <span className="ar-results-count">
                            {reports.length} {reports.length === 1 ? "report" : "reports"}
                        </span>
                    </div>

                    {loading && <p className="ar-message">Loading reports...</p>}
                    {error && <p className="ar-error">{error}</p>}

                    {!loading && !error && (
                        <div className="ar-table-wrapper">
                            <table className="ar-table">
                                <thead>
                                    <tr>
                                        <th>Report ID</th>
                                        <th>Type</th>
                                        <th>Document Type</th>
                                        <th>Document Name</th>
                                        <th>Reporter</th>
                                        <th>Lost/Found Date</th>
                                        <th>Location</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reports.length === 0 ? (
                                        <tr>
                                            <td colSpan="9" className="ar-empty">
                                                No reports match your filters.
                                            </td>
                                        </tr>
                                    ) : (
                                        reports.map((report) => (
                                            <tr key={`${report.reportType}-${report.reportId}`}>
                                                <td className="ar-id-cell">
                                                    {formatReportId(report)}
                                                </td>
                                                <td>
                                                    <span
                                                        className={`type-badge ${report.reportType.toLowerCase()}`}
                                                    >
                                                        {report.reportType === "LOST"
                                                            ? "Lost"
                                                            : "Found"}
                                                    </span>
                                                </td>
                                                <td>{report.documentType}</td>
                                                <td className="ar-name-cell">
                                                    {report.documentName}
                                                </td>
                                                <td>{report.reportedByName || "—"}</td>
                                                <td>{formatDate(report.eventDate)}</td>
                                                <td>{report.location}</td>
                                                <td>{getStatusBadge(report.status)}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="ar-view-link"
                                                        onClick={() => openModal(report)}
                                                    >
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            {/* View / Status Update Modal */}
            {selectedReport && (
                <div className="ar-modal-overlay" onClick={closeModal}>
                    <div className="ar-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="ar-modal-header">
                            <h2>Report {formatReportId(selectedReport)}</h2>
                            <button
                                type="button"
                                className="ar-modal-close"
                                onClick={closeModal}
                            >
                                ×
                            </button>
                        </div>

                        <div className="ar-modal-details">
                            <p>
                                <strong>Type:</strong>{" "}
                                {selectedReport.reportType === "LOST" ? "Lost" : "Found"}
                            </p>
                            <p>
                                <strong>Document:</strong> {selectedReport.documentType} —{" "}
                                {selectedReport.documentName}
                            </p>
                            <p>
                                <strong>Description:</strong>{" "}
                                {selectedReport.description || "—"}
                            </p>
                            <p>
                                <strong>Location:</strong> {selectedReport.location}
                            </p>
                            <p>
                                <strong>Lost/Found Date:</strong>{" "}
                                {formatDate(selectedReport.eventDate)}
                            </p>
                            <p>
                                <strong>Reporter:</strong>{" "}
                                {selectedReport.reportedByName || "—"} (
                                {selectedReport.reportedByEmail || "—"})
                            </p>
                        </div>

                        <div className="ar-field">
                            <label>Update Status</label>
                            <select
                                value={newStatus}
                                onChange={(e) => setNewStatus(e.target.value)}
                            >
                                <option value="open">Open</option>
                                <option value="under review">Under Review</option>
                                <option value="resolved">Resolved</option>
                            </select>
                        </div>

                        <div className="ar-modal-actions">
                            <button
                                type="button"
                                className="ar-btn-secondary"
                                onClick={closeModal}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="ar-btn-primary"
                                onClick={handleSaveStatus}
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Status"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AllReports;