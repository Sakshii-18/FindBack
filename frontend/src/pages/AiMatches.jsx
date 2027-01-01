import { useEffect, useState } from "react";
import AdminNavbar from "../components/AdminNavbar";
import RunAiMatchButton from "../components/RunAiMatchButton";
import "./AiMatches.css";

const TABS = [
    { label: "All", value: "" },
    { label: "Pending", value: "PENDING" },
    { label: "Approved", value: "APPROVED" },
    { label: "Rejected", value: "REJECTED" },
];

function AiMatches() {
    const [matches, setMatches] = useState([]);
    const [activeStatus, setActiveStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    // Notify Users popup state (no IDs needed)
    const [notifyMatch, setNotifyMatch] = useState(null);
    const [sendToLost, setSendToLost] = useState(true);
    const [sendToFound, setSendToFound] = useState(true);
    const [notifyMessage, setNotifyMessage] = useState("");
    const [sendingNotify, setSendingNotify] = useState(false);

    const parseMatchExplanation = (rawText = "") => {
        if (rawText.startsWith("[Groq AI]")) {
            return {
                source: "ai",
                label: "AI Match",
                text: rawText.replace("[Groq AI]", "").trim(),
            };
        }
        if (rawText.startsWith("[Rule-based fallback]")) {
            return {
                source: "fallback",
                label: "Fallback Rule Match",
                text: rawText.replace("[Rule-based fallback]", "").trim(),
            };
        }
        return {
            source: "ai",
            label: "AI Match",
            text: rawText,
        };
    };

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

    const openNotifyModal = (match) => {
        setNotifyMatch(match);
        setSendToLost(true);
        setSendToFound(true);
        setNotifyMessage(
            `Good news! Your ${match.lostDocumentType || "document"} (${match.lostDocumentName || ""}) has been matched. Please visit the MES IMCC admin desk for verification.`
        );
    };

    const handleReview = async (match, newStatus) => {
        setUpdatingId(match.matchId);
        setError("");

        try {
            const token = localStorage.getItem("token");
            const response = await fetch(
                `http://localhost:8081/api/admin/matches/${match.matchId}/review`,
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
                if (newStatus === "APPROVED") {
                    openNotifyModal(match);
                }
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

    const handleSendNotification = async (e) => {
        e.preventDefault();
        if (!notifyMatch) return;

        const targetIds = [];
        if (sendToLost && notifyMatch.lostUserId) {
            targetIds.push(notifyMatch.lostUserId);
        }
        if (
            sendToFound &&
            notifyMatch.foundUserId &&
            notifyMatch.foundUserId !== notifyMatch.lostUserId
        ) {
            targetIds.push(notifyMatch.foundUserId);
        }

        if (targetIds.length === 0) {
            alert("Please select at least one recipient.");
            return;
        }
        if (!notifyMessage.trim()) {
            alert("Please type a message.");
            return;
        }

        setSendingNotify(true);
        try {
            const token = localStorage.getItem("token");
            const requests = targetIds.map((userId) =>
                fetch("http://localhost:8081/api/admin/notifications", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                    body: JSON.stringify({
                        recipientUserId: Number(userId),
                        notificationType: "MATCH_FOUND",
                        message: notifyMessage.trim(),
                    }),
                })
            );

            const responses = await Promise.all(requests);
            if (responses.every((res) => res.ok)) {
                alert(
                    targetIds.length === 2
                        ? "Notification sent to both Lost & Found reporters!"
                        : "Notification sent successfully!"
                );
                setNotifyMatch(null);
            } else {
                alert("Failed to send one or more notifications.");
            }
        } catch (err) {
            alert("Unable to connect to the server.");
        } finally {
            setSendingNotify(false);
        }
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
                        <RunAiMatchButton onMatchesGenerated={() => fetchMatches(activeStatus)} />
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
                            const { source, label, text } = parseMatchExplanation(
                                match.explanation || "No explanation provided."
                            );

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
                                        <span className={`match-source-badge ${source}`}>
                                            {label}
                                        </span>{" "}
                                        <strong>Reason:</strong> {text}
                                    </div>

                                    <div className="match-actions">
                                        {statusLower === "pending" && (
                                            <>
                                                <button
                                                    type="button"
                                                    className="action-btn reject-btn"
                                                    disabled={isBusy}
                                                    onClick={() => handleReview(match, "REJECTED")}
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    type="button"
                                                    className="action-btn approve-btn"
                                                    disabled={isBusy}
                                                    onClick={() => handleReview(match, "APPROVED")}
                                                >
                                                    Approve Match
                                                </button>
                                            </>
                                        )}

                                        {statusLower === "approved" && (
                                            <button
                                                type="button"
                                                className="action-btn notify-btn"
                                                onClick={() => openNotifyModal(match)}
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

            {/* Notify Users Popup Modal */}
            {notifyMatch && (
                <div className="ar-modal-overlay" onClick={() => setNotifyMatch(null)}>
                    <div className="ar-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="ar-modal-header">
                            <h2>Notify Users</h2>
                            <button
                                type="button"
                                className="ar-modal-close"
                                onClick={() => setNotifyMatch(null)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSendNotification}>
                            <div className="ar-field">
                                <label>Send To</label>
                                <div className="notify-recipients-box">
                                    <label className="notify-checkbox-row">
                                        <input
                                            type="checkbox"
                                            checked={sendToLost}
                                            onChange={(e) => setSendToLost(e.target.checked)}
                                        />
                                        <span className="notify-role-pill lost">Lost</span>
                                        <span>
                                            {notifyMatch.lostReporterName || "Lost Reporter"}
                                        </span>
                                    </label>

                                    <label className="notify-checkbox-row">
                                        <input
                                            type="checkbox"
                                            checked={sendToFound}
                                            onChange={(e) => setSendToFound(e.target.checked)}
                                        />
                                        <span className="notify-role-pill found">Found</span>
                                        <span>
                                            {notifyMatch.foundReporterName || "Found Reporter"}
                                        </span>
                                    </label>
                                </div>
                            </div>

                            <div className="ar-field">
                                <label>Message</label>
                                <textarea
                                    rows="4"
                                    placeholder="Type your notification message..."
                                    value={notifyMessage}
                                    onChange={(e) => setNotifyMessage(e.target.value)}
                                />
                            </div>

                            <div className="ar-modal-actions">
                                <button
                                    type="button"
                                    className="ar-btn-secondary"
                                    onClick={() => setNotifyMatch(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="ar-btn-primary"
                                    disabled={sendingNotify}
                                >
                                    {sendingNotify ? "Sending..." : "Send Notification"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AiMatches;