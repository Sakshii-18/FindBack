package com.findback.findback.controller;

import com.findback.findback.entity.FoundReport;
import com.findback.findback.entity.LostReport;
import com.findback.findback.repository.FoundReportRepository;
import com.findback.findback.repository.LostReportRepository;
import com.findback.findback.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class AdminDashboardController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LostReportRepository lostReportRepository;

    @Autowired
    private FoundReportRepository foundReportRepository;

    @GetMapping("/api/admin/dashboard")
    public ResponseEntity getAdminDashboard() {
        Map<String, Object> response = new HashMap<>();

        // 1. Stat Cards
        long totalUsers = userRepository.count();
        long totalLost = lostReportRepository.count();
        long totalFound = foundReportRepository.count();

        response.put("totalUsers", totalUsers);
        response.put("totalLostReports", totalLost);
        response.put("totalFoundReports", totalFound);
        response.put("pendingMatchesCount", 0);
        response.put("pendingMatches", new ArrayList<>());

        // 2. Combine Lost and Found reports into one list
        ArrayList recentReports = new ArrayList<>();

        List<LostReport> lostList = lostReportRepository.findAll();
        for (LostReport l : lostList) {
            Map<String, Object> row = new HashMap<>();
            row.put("reportId", "L-" + l.getLostReportId());
            row.put("type", "Lost");
            row.put("documentName", l.getDocumentName());
            row.put("location", l.getLostLocation());
            row.put("status", l.getStatus());

            if (l.getUser() != null) {
                row.put("reporterName", l.getUser().getName());
            } else {
                row.put("reporterName", "Unknown");
            }

            recentReports.add(row);
        }

        List<FoundReport> foundList = foundReportRepository.findAll();
        for (FoundReport f : foundList) {
            Map<String, Object> row = new HashMap<>();
            row.put("reportId", "F-" + f.getFoundReportId());
            row.put("type", "Found");
            row.put("documentName", f.getDocumentName());
            row.put("location", f.getFoundLocation());
            row.put("status", f.getStatus());

            if (f.getUser() != null) {
                row.put("reporterName", f.getUser().getName());
            } else {
                row.put("reporterName", "Unknown");
            }

            recentReports.add(row);
        }

        response.put("recentReports", recentReports);

        return ResponseEntity.ok(response);
    }
}