import { useState } from "react";
import "./ReportFoundDocument.css";

function ReportFoundDocument() {
    const [documentType, setDocumentType] = useState("");
    const [documentName, setDocumentName] = useState("");
    const [description, setDescription] = useState("");
    const [foundDate, setFoundDate] = useState("");
    const [foundLocation, setFoundLocation] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleCancel = () => {
        setDocumentType("");
        setDocumentName("");
        setDescription("");
        setFoundDate("");
        setFoundLocation("");
        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!documentType.trim() || !documentName.trim() || !foundDate || !foundLocation.trim()) {
            setError("Please fill in all required fields.");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            setError("You must be logged in to report a found document.");
            return;
        }

        setSubmitting(true);
        try {
            const response = await fetch("http://localhost:8081/api/found-reports", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify({
                    documentType,
                    documentName,
                    description,
                    foundDate,
                    foundLocation,
                }),
            });

            if (response.ok) {
                setSuccess("Found document report submitted successfully!");
                setDocumentType("");
                setDocumentName("");
                setDescription("");
                setFoundDate("");
                setFoundLocation("");
            } else if (response.status === 401 || response.status === 403) {
                setError("Session expired or unauthorized. Please log in again.");
            } else {
                const text = await response.text();
                setError(text || "Failed to submit report.");
            }
        } catch (err) {
            setError("Unable to connect to the server. Is the backend running?");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="found-page">
            {/* Top Navbar */}
            <header className="fb-navbar">
                <div className="fb-brand">FindBack</div>
                <nav className="fb-nav-links">
                    <a href="/dashboard">Dashboard</a>
                    <a href="/lost-reports">Lost Reports</a>
                    <a href="/found-reports" className="active">Found Reports</a>
                    <a href="/notifications">Notifications</a>
                </nav>
                <div className="fb-nav-actions">
                    <a href="/profile" className="fb-profile-link">Profile</a>
                    <button
                        type="button"
                        className="fb-logout-btn"
                        onClick={() => {
                            localStorage.removeItem("token");
                            window.location.href = "/login";
                        }}
                    >
                        Logout
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="found-main">
                <a href="/dashboard" className="back-link">← Back to My Dashboard</a>

                <h1 className="page-title">Report a Found Document</h1>
                <p className="page-subtitle">
                    Share details of the document you found so administrators can review possible matches
                </p>

                <div className="found-form-card">
                    <form onSubmit={handleSubmit} noValidate>
                        {/* Row 1: Document Type & Document Name */}
                        <div className="form-row two-col">
                            <div className="form-group">
                                <label htmlFor="documentType">Document Type</label>
                                <select
                                    id="documentType"
                                    value={documentType}
                                    onChange={(e) => setDocumentType(e.target.value)}
                                >
                                    <option value="">Select a document type</option>
                                    <option value="ID Card">ID Card</option>
                                    <option value="Passport">Passport</option>
                                    <option value="Driving License">Driving License</option>
                                    <option value="Academic Certificate">Academic Certificate</option>
                                    <option value="Other">Other</option>
                                </select>
                                <span className="helper-text">
                                    ID Card, Passport, Driving License, Academic Certificate, or Other
                                </span>
                            </div>

                            <div className="form-group">
                                <label htmlFor="documentName">Document Name</label>
                                <input
                                    type="text"
                                    id="documentName"
                                    placeholder="e.g., College ID Card"
                                    value={documentName}
                                    onChange={(e) => setDocumentName(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Row 2: Description */}
                        <div className="form-group">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                rows="4"
                                placeholder="Describe what the document looks like and any distinguishing details."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                            <span className="info-note">
                                <span className="info-icon">i</span>
                                Do not enter complete document numbers or sensitive personal details.
                            </span>
                        </div>

                        {/* Row 3: Found Date & Found Location */}
                        <div className="form-row date-location-col">
                            <div className="form-group">
                                <label htmlFor="foundDate">Found Date</label>
                                <input
                                    type="date"
                                    id="foundDate"
                                    value={foundDate}
                                    onChange={(e) => setFoundDate(e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="foundLocation">Found Location</label>
                                <input
                                    type="text"
                                    id="foundLocation"
                                    placeholder="e.g., Main Library, Campus Gate, or Bus Stand"
                                    value={foundLocation}
                                    onChange={(e) => setFoundLocation(e.target.value)}
                                />
                            </div>
                        </div>

                        {error && <p className="error-message">{error}</p>}
                        {success && <p className="success-message">{success}</p>}

                        <div className="form-divider" />

                        <div className="form-actions">
                            <button
                                type="button"
                                className="cancel-btn"
                                onClick={handleCancel}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="submit-btn"
                                disabled={submitting}
                            >
                                {submitting ? "Submitting..." : "Submit Found Report"}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}

export default ReportFoundDocument;