import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar";
// Uncomment once Sakshi pushes RunAiMatchButton.jsx:
// import RunAiMatchButton from "../components/RunAiMatchButton";
import "./AiMatches.css";

const TABS = [
    { label: "All", value: "" },
    { label: "Pending", value: "PENDING" },
    { label: "Approved", value: "APPROVED" },
    { label: "Rejected", value: "REJECTED" },
];

function AiMatches() {
    const navigate = useNavigate();

    const [matches, setMatches] = useState([]);
    const [activeStatus, setActiveStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const fetchMatches = async (statusFilter = activeStatus) => {
        setLoading(true);
        setError("");

        const url = statusFilter
            ? `http://localhost:8081/api/admin/matches?status=${statusFilter}`
            : "http://localhost:8081/api/admin/matches";

        try {
            const token = localStorage.getItem("token");
            const response = await fetch(url, {
                method: "GET",
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });

            if (response.ok) {
                const data = await response.json();
                setMatches(data);
            } else if (response.status === 401 || response.status === 403) {
                setError("Unauthorized. Please log in as Admin.");
            } else {
                setError("Failed to load AI match suggestions.");
            }
        } catch (err) {
            setError("Unable to connect to the server. Is the backend running?");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMatches(activeStatus);
    }, [activeStatus]);

    const handleReview = async (matchId, newStatus) => {
        setUpdatingId(matchId);
        setError("");

        try {
            const token = localStorage.getItem("token");
            const response = await fetch(
                `http://localhost:8081/api/admin/matches/${matchId}/review`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                    body: JSON.stringify({ status: newStatus }),
                }
            );

            if (response.ok) {
                fetchMatches(activeStatus);
            } else {
                const text = await response.text();
                setError(text || "Failed to update match status.");
            }
        } catch (err) {
            setError("Unable to connect to the server.");
        } finally {
            setUpdatingId(null);
        }
    };

    const handleNotify = (match) => {
        navigate("/admin/notifications", {
            state: {
                matchId: match.matchId,
                lostReporterName: match.lostReporterName,
                lostReporterEmail: match.lostReporterEmail,
                foundReporterName: match.foundReporterName,
                foundReporterEmail: match.foundReporterEmail,
                lostDocumentName: match.lostDocumentName,
                foundDocumentName: match.foundDocumentName,
            },
        });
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

    return (
        <div className="ai-matches-page">
            <AdminNavbar />

            <main className="ai-matches-main">
                <div className="matches-header-row">
                    <div>
                        <h1 className="matches-title">AI Match Suggestions</h1>
                        <p className="matches-subtitle">
                            Compare suggested Lost &amp; Found document pairs and approve or reject matches
                        </p>
                    </div>
                    <div className="matches-header-action">
                        {/* Replace this placeholder with <RunAiMatchButton onMatchesGenerated={() => fetchMatches(activeStatus)} /> once Sakshi pushes it */}
                        <button
                            type="button"
                            className="run-ai-placeholder-btn"
                            disabled
                            title="Waiting for RunAiMatchButton component"
                        >
                            Run AI Match Check
                        </button>
                    </div>
                </div>

                <div className="ai-disclaimer">
                    <strong>Note:</strong> AI only suggests potential matches based on document descriptions.
                    An administrator must review and approve a pair before notifying users.
                </div>

                {/* Status Filter Tabs */}
                <div className="status-tabs">
                    {TABS.map((tab) => (
                        <button
                            key={tab.value}
                            type="button"
                            className={`tab-btn ${activeStatus === tab.value ? "active" : ""}`}
                            onClick={() => setActiveStatus(tab.value)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {error && <div className="matches-error-msg">{error}</div>}

                {loading ? (
                    <div className="matches-state-msg">Loading match suggestions...</div>
                ) : matches.length === 0 ? (
                    <div className="matches-state-msg">
                        No match suggestions found
                        {activeStatus ? ` with status "${activeStatus}"` : ""}.
                    </div>
                ) : (
                    <div className="matches-list">
                        {matches.map((match) => {
                            const statusLower = (match.status || "PENDING").toLowerCase();
                            const score = Math.round(match.matchScore ?? 0);
                            const isBusy = updatingId === match.matchId;

                            return (
                                <div key={match.matchId} className="match-card">
                                    <div className="match-card-top">
                                        <span className="match-id-label">
                                            Match #{match.matchId}
                                        </span>
                                        <div className="match-badges">
                                            <span
                                                className={`score-badge ${
                                                    score < 70 ? "medium" : ""
                                                }`}
                                            >
                                                {score}% Match
                                            </span>
                                            <span
                                                className={`match-status-badge ${statusLower}`}
                                            >
                                                {match.status || "PENDING"}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="comparison-grid">
                                        <div className="report-box lost">
                                            <span className="report-box-tag">Lost Report #{match.lostReportId}</span>
                                            <h3>{match.lostDocumentName || "Untitled Document"}</h3>
                                            <p className="report-meta">
                                                <strong>Type:</strong> {match.lostDocumentType || "—"}
                                            </p>
                                            <p className="report-meta">
                                                <strong>Location:</strong> {match.lostLocation || "—"}
                                            </p>
                                            <p className="report-meta">
                                                <strong>Date:</strong> {formatDate(match.lostDate)}
                                            </p>
                                            <p className="report-meta">
                                                <strong>Description:</strong> {match.lostDescription || "—"}
                                            </p>
                                            <p className="report-meta">
                                                <strong>Reported by:</strong>{" "}
                                                {match.lostReporterName || "—"} ({match.lostReporterEmail || "—"})
                                            </p>
                                        </div>

                                        <div className="report-box found">
                                            <span className="report-box-tag">Found Report #{match.foundReportId}</span>
                                            <h3>{match.foundDocumentName || "Untitled Document"}</h3>
                                            <p className="report-meta">
                                                <strong>Type:</strong> {match.foundDocumentType || "—"}
                                            </p>
                                            <p className="report-meta">
                                                <strong>Location:</strong> {match.foundLocation || "—"}
                                            </p>
                                            <p className="report-meta">
                                                <strong>Date:</strong> {formatDate(match.foundDate)}
                                            </p>
                                            <p className="report-meta">
                                                <strong>Description:</strong> {match.foundDescription || "—"}
                                            </p>
                                            <p className="report-meta">
                                                <strong>Reported by:</strong>{" "}
                                                {match.foundReporterName || "—"} ({match.foundReporterEmail || "—"})
                                            </p>
                                        </div>
                                    </div>

                                    <div className="ai-explanation-box">
                                        <strong>AI Reason:</strong> {match.explanation || "No explanation provided."}
                                    </div>

                                    <div className="match-actions">
                                        {statusLower === "pending" && (
                                            <>
                                                <button
                                                    type="button"
                                                    className="action-btn reject-btn"
                                                    disabled={isBusy}
                                                    onClick={() => handleReview(match.matchId, "REJECTED")}
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    type="button"
                                                    className="action-btn approve-btn"
                                                    disabled={isBusy}
                                                    onClick={() => handleReview(match.matchId, "APPROVED")}
                                                >
                                                    Approve Match
                                                </button>
                                            </>
                                        )}

                                        {statusLower === "approved" && (
                                            <button
                                                type="button"
                                                className="action-btn notify-btn"
                                                onClick={() => handleNotify(match)}
                                            >
                                                Notify Users
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}

export default AiMatches;