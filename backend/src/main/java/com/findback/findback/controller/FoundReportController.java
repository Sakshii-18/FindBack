package com.findback.findback.controller;

import com.findback.findback.dto.FoundReportRequest;
import com.findback.findback.entity.FoundReport;
import com.findback.findback.entity.User;
import com.findback.findback.repository.FoundReportRepository;
import com.findback.findback.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/found-reports")
@CrossOrigin(origins = "http://localhost:5173")
public class FoundReportController {

    @Autowired
    private FoundReportRepository foundReportRepository;

    @Autowired
    private UserRepository userRepository;


    // three wndpoints added for foundreports to create foundreport and to see specific users found reports only and find by id 

    @PostMapping
    public ResponseEntity<?> createFoundReport(
            @RequestBody FoundReportRequest reportRequest,
            Authentication authentication
    ) {
        String email = authentication.getName();
        Optional<User> optionalUser = userRepository.findByEmail(email);

        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not found");
        }

        FoundReport foundReport = new FoundReport();
        foundReport.setUser(optionalUser.get());
        foundReport.setDocumentType(reportRequest.getDocumentType());
        foundReport.setDocumentName(reportRequest.getDocumentName());
        foundReport.setDescription(reportRequest.getDescription());
        foundReport.setFoundDate(reportRequest.getFoundDate());
        foundReport.setFoundLocation(reportRequest.getFoundLocation());
        foundReport.setStatus("open");

        FoundReport savedReport = foundReportRepository.save(foundReport);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedReport);
    }




    @GetMapping("/my")
    public ResponseEntity<?> getMyFoundReports(Authentication authentication) {
        String email = authentication.getName();
        Optional<User> optionalUser = userRepository.findByEmail(email);

        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not found");
        }

        List<FoundReport> reports =
                foundReportRepository.findByUser_UserIdOrderByCreatedAtDesc(optionalUser.get().getUserId());
        return ResponseEntity.ok(reports);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getFoundReportById(@PathVariable Integer id) {
        Optional<FoundReport> optionalReport = foundReportRepository.findById(id);

        if (optionalReport.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Found report not found");
        }

        return ResponseEntity.ok(optionalReport.get());
    }
}