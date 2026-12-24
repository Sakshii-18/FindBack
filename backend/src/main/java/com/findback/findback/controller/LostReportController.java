package com.findback.findback.controller;

import com.findback.findback.dto.LostReportRequest;
import com.findback.findback.entity.LostReport;
import com.findback.findback.entity.User;
import com.findback.findback.repository.LostReportRepository;
import com.findback.findback.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lost-reports")
@CrossOrigin(origins = "http://localhost:5173")
public class LostReportController {

    @Autowired
    private LostReportRepository lostReportRepository;

    @Autowired
    private UserRepository userRepository;

    // 1. Create a new lost report (uses logged-in user from JWT)
    @PostMapping
    public ResponseEntity<?> createLostReport(
            @RequestBody LostReportRequest request,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("User not found");
        }

        LostReport report = new LostReport();
        report.setUser(user);
        report.setDocumentType(request.getDocumentType());
        report.setDocumentName(request.getDocumentName());
        report.setDescription(request.getDescription());
        report.setLostDate(request.getLostDate());
        report.setLostLocation(request.getLostLocation());
        report.setStatus("open");

        LostReport saved = lostReportRepository.save(report);
        return ResponseEntity.ok(saved);
    }

    // 2. Get all lost reports for the logged-in user (newest first)
    @GetMapping("/my")
    public ResponseEntity<?> getMyLostReports(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("User not found");
        }
        List<LostReport> reports = lostReportRepository.findByUser_UserIdOrderByCreatedAtDesc(user.getUserId());
        return ResponseEntity.ok(reports);
    }

    // 3. Get a single lost report by ID (with ownership check from JWT)
    @GetMapping("/{id}")
    public ResponseEntity<?> getLostReportById(
            @PathVariable Integer id,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("User not found");
        }

        LostReport report = lostReportRepository.findById(id).orElse(null);
        if (report == null) {
            return ResponseEntity.notFound().build();
        }
        if (!report.getUser().getUserId().equals(user.getUserId())) {
            return ResponseEntity.status(403).body("Forbidden: you do not own this report");
        }
        return ResponseEntity.ok(report);
    }
}