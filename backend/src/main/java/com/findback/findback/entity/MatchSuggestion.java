package com.findback.findback.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "match_suggestions")
public class MatchSuggestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer matchId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "lost_report_id", nullable = false)
    private LostReport lostReport;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "found_report_id", nullable = false)
    private FoundReport foundReport;

    @Column(nullable = false)
    private Integer matchScore; // 0 to 100

    @Column(columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "review_status")
    private String status = "pending";// PENDING, APPROVED, REJECTED

    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.status == null || this.status.isBlank()) {
            this.status = "PENDING";
        }
    }

    // Getters & Setters
    public Integer getMatchId() {
        return matchId;
    }

    public void setMatchId(Integer matchId) {
        this.matchId = matchId;
    }

    public LostReport getLostReport() {
        return lostReport;
    }

    public void setLostReport(LostReport lostReport) {
        this.lostReport = lostReport;
    }

    public FoundReport getFoundReport() {
        return foundReport;
    }

    public void setFoundReport(FoundReport foundReport) {
        this.foundReport = foundReport;
    }

    public Integer getMatchScore() {
        return matchScore;
    }

    public void setMatchScore(Integer matchScore) {
        this.matchScore = matchScore;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}