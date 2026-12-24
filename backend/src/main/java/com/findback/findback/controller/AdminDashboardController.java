package com.findback.findback.controller;

import com.findback.findback.entity.FoundReport;
import com.findback.findback.entity.LostReport;
import com.findback.findback.entity.MatchSuggestion;
import com.findback.findback.repository.FoundReportRepository;
import com.findback.findback.repository.LostReportRepository;
import com.findback.findback.repository.MatchSuggestionRepository;
import com.findback.findback.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class AdminDashboardController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LostReportRepository lostReportRepository;

    @Autowired
    private FoundReportRepository foundReportRepository;

    @Autowired
    private MatchSuggestionRepository matchSuggestionRepository;

    @GetMapping("/api/admin/dashboard")
    public ResponseEntity> getAdminDashboard() {
        Map<String, Object> response = new HashMap<>();

        // 1. 4 Stat Cards
        response.put("totalUsers", userRepository.count());
        response.put("totalLostReports", lostReportRepository.count());
        response.put("totalFoundReports", foundReportRepository.count());

        List<MatchSuggestion> allMatches = matchSuggestionRepository.findAll();
        List> pendingMatches = new ArrayList<>();

        for (MatchSuggestion m : allMatches) {
            if ("pending".equalsIgnoreCase(m.getReviewStatus())) {
                Map<String, Object> matchMap = new HashMap<>();
                matchMap.put("matchId", m.getMatchId());
                matchMap.put("matchScore", m.getMatchScore());
                matchMap.put("documentName", m.getLostReport() != null ? m.getLostReport().getDocumentName() : "Document");
                matchMap.put("lostReportCode", m.getLostReport() != null ? "L-" + m.getLostReport().getLostReportId() : "L-?");
                matchMap.put("foundReportCode", m.getFoundReport() != null ? "F-" + m.getFoundReport().getFoundReportId() : "F-?");
                matchMap.put("explanation", "Potential match based on document details and location.");
                pendingMatches.add(matchMap);
            }
        }

        response.put("pendingMatchesCount", pendingMatches.size());
        response.put("pendingMatches", pendingMatches.stream().limit(4).toList());

        // 2. Recent Reports (combining Lost & Found)
        List> recentReports = new ArrayList<>();

        for (LostReport l : lostReportRepository.findAll()) {
            Map<String, Object> row = new HashMap<>();
            row.put("reportId", "L-" + l.getLostReportId());
            row.put("type", "Lost");
            row.put("documentName", l.getDocumentName());
            row.put("reporterName", l.getUser() != null ? l.getUser().getName() : "Unknown");
            row.put("location", l.getLostLocation());
            row.put("status", l.getStatus());
            recentReports.add(row);
        }

        for (FoundReport f : foundReportRepository.findAll()) {
            Map<String, Object> row = new HashMap<>();
            row.put("reportId", "F-" + f.getFoundReportId());
            row.put("type", "Found");
            row.put("documentName", f.getDocumentName());
            row.put("reporterName", f.getUser() != null ? f.getUser().getName() : "Unknown");
            row.put("location", f.getFoundLocation());
            row.put("status", f.getStatus());
            recentReports.add(row);
        }

        // Show latest 5 reports
        Collections.reverse(recentReports);
        response.put("recentReports", recentReports.stream().limit(5).toList());

        return ResponseEntity.ok(response);
    }
}