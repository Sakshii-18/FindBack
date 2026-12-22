package com.findback.findback.controller;

import com.findback.findback.dto.LostReportRequest;
import com.findback.findback.entity.LostReport;
import com.findback.findback.entity.User;
import com.findback.findback.repository.LostReportRepository;
import com.findback.findback.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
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

    // 1. Create a new lost report
    @PostMapping
    public ResponseEntity<?> createLostReport(
            @RequestParam Integer userId,
            @RequestBody LostReportRequest request) {

        User user = userRepository.findById(userId).orElse(null);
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

    // 2. Get all lost reports for a specific user (newest first)
    @GetMapping("/my")
    public ResponseEntity<List<LostReport>> getMyLostReports(@RequestParam Integer userId) {
        return ResponseEntity.ok(lostReportRepository.findByUser_UserIdOrderByCreatedAtDesc(userId));
    }

    // 3. Get a single lost report by ID (with ownership check)
    @GetMapping("/{id}")
    public ResponseEntity<?> getLostReportById(
            @PathVariable Integer id,
            @RequestParam Integer userId) {

        LostReport report = lostReportRepository.findById(id).orElse(null);
        if (report == null) {
            return ResponseEntity.notFound().build();
        }
        if (!report.getUser().getUserId().equals(userId)) {
            return ResponseEntity.status(403).body("Forbidden: you do not own this report");
        }
        return ResponseEntity.ok(report);
    }
}