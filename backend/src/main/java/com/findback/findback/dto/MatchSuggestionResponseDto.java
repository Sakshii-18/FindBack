package com.findback.findback.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class MatchSuggestionResponseDto {

    private Long matchId;
    private Integer matchScore;
    private String explanation;
    private String status;
    private LocalDateTime createdAt;

    // Lost report details
    private Integer lostReportId;
    private String lostDocumentType;
    private String lostDocumentName;
    private String lostDescription;
    private LocalDate lostDate;
    private String lostLocation;
    private String lostReporterName;
    private String lostReporterEmail;

    // Found report details
    private Integer foundReportId;
    private String foundDocumentType;
    private String foundDocumentName;
    private String foundDescription;
    private LocalDate foundDate;
    private String foundLocation;
    private String foundReporterName;
    private String foundReporterEmail;

    public MatchSuggestionResponseDto() {
    }

    public Long getMatchId() { return matchId; }
    public void setMatchId(Long matchId) { this.matchId = matchId; }

    public Integer getMatchScore() { return matchScore; }
    public void setMatchScore(Integer matchScore) { this.matchScore = matchScore; }

    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public Integer getLostReportId() { return lostReportId; }
    public void setLostReportId(Integer lostReportId) { this.lostReportId = lostReportId; }

    public String getLostDocumentType() { return lostDocumentType; }
    public void setLostDocumentType(String lostDocumentType) { this.lostDocumentType = lostDocumentType; }

    public String getLostDocumentName() { return lostDocumentName; }
    public void setLostDocumentName(String lostDocumentName) { this.lostDocumentName = lostDocumentName; }

    public String getLostDescription() { return lostDescription; }
    public void setLostDescription(String lostDescription) { this.lostDescription = lostDescription; }

    public LocalDate getLostDate() { return lostDate; }
    public void setLostDate(LocalDate lostDate) { this.lostDate = lostDate; }

    public String getLostLocation() { return lostLocation; }
    public void setLostLocation(String lostLocation) { this.lostLocation = lostLocation; }

    public String getLostReporterName() { return lostReporterName; }
    public void setLostReporterName(String lostReporterName) { this.lostReporterName = lostReporterName; }

    public String getLostReporterEmail() { return lostReporterEmail; }
    public void setLostReporterEmail(String lostReporterEmail) { this.lostReporterEmail = lostReporterEmail; }

    public Integer getFoundReportId() { return foundReportId; }
    public void setFoundReportId(Integer foundReportId) { this.foundReportId = foundReportId; }

    public String getFoundDocumentType() { return foundDocumentType; }
    public void setFoundDocumentType(String foundDocumentType) { this.foundDocumentType = foundDocumentType; }

    public String getFoundDocumentName() { return foundDocumentName; }
    public void setFoundDocumentName(String foundDocumentName) { this.foundDocumentName = foundDocumentName; }

    public String getFoundDescription() { return foundDescription; }
    public void setFoundDescription(String foundDescription) { this.foundDescription = foundDescription; }

    public LocalDate getFoundDate() { return foundDate; }
    public void setFoundDate(LocalDate foundDate) { this.foundDate = foundDate; }

    public String getFoundLocation() { return foundLocation; }
    public void setFoundLocation(String foundLocation) { this.foundLocation = foundLocation; }

    public String getFoundReporterName() { return foundReporterName; }
    public void setFoundReporterName(String foundReporterName) { this.foundReporterName = foundReporterName; }

    public String getFoundReporterEmail() { return foundReporterEmail; }
    public void setFoundReporterEmail(String foundReporterEmail) { this.foundReporterEmail = foundReporterEmail; }
}