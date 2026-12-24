package com.findback.findback.controller;

import com.findback.findback.entity.User;
import com.findback.findback.repository.LostReportRepository;
import com.findback.findback.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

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

        int lostCount = lostReportRepository.findByUser_UserIdOrderByLostReportIdDesc(user.getUserId()).size();

        return ResponseEntity.ok(Map.of(
                "name", user.getName(),
                "email", user.getEmail(),
                "role", user.getRole(),
                "lostReportsCount", lostCount,
                "foundReportsCount", 0,
                "unreadNotificationsCount", 0
        ));
    }
}