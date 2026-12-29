package com.findback.findback.controller;

import com.findback.findback.entity.LostReport;
import com.findback.findback.entity.User;
import com.findback.findback.repository.LostReportRepository;
import com.findback.findback.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LostReportRepository lostReportRepository;

    @GetMapping("/user")
    public ResponseEntity<?> getUserDashboard(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        List<LostReport> lostReports =
                lostReportRepository.findByUser_UserIdOrderByCreatedAtDesc(user.getUserId());

        List> recentReports = lostReports.stream()
                .limit(5)
                .map(r -> {
                    Map<String, Object> row = new HashMap<>();
                    row.put("id", r.getReportId());
                    row.put("type", "Lost");
                    row.put("documentType", r.getDocumentType() != null ? r.getDocumentType() : "");
                    row.put("documentName", r.getDocumentName() != null ? r.getDocumentName() : "");
                    row.put("date", r.getLostDate() != null ? r.getLostDate().toString() : "");
                    row.put("location", r.getLocation() != null ? r.getLocation() : "");
                    row.put("status", r.getStatus() != null ? r.getStatus() : "Open");
                    return row;
                })
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        response.put("lostReportsCount", lostReports.size());
        response.put("foundReportsCount", 0);
        response.put("unreadNotificationsCount", 0);
        response.put("recentReports", recentReports);

        return ResponseEntity.ok(response);
    }
}