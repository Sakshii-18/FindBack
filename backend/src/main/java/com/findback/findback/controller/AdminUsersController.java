package com.findback.findback.controller;

import com.findback.findback.entity.FoundReport;
import com.findback.findback.entity.LostReport;
import com.findback.findback.entity.User;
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
public class AdminUsersController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LostReportRepository lostReportRepository;

    @Autowired
    private FoundReportRepository foundReportRepository;

    @GetMapping("/api/admin/users")
    public ResponseEntity<ArrayList> getAllUsers() {
        List<User> allUsers = userRepository.findAll();
        List<LostReport> allLost = lostReportRepository.findAll();
        List<FoundReport> allFound = foundReportRepository.findAll();

        ArrayList result = new ArrayList<>();

        for (User u : allUsers) {
            int lostCount = 0;
            for (LostReport l : allLost) {
                if (l.getUser() != null && l.getUser().getUserId().equals(u.getUserId())) {
                    lostCount++;
                }
            }

            int foundCount = 0;
            for (FoundReport f : allFound) {
                if (f.getUser() != null && f.getUser().getUserId().equals(u.getUserId())) {
                    foundCount++;
                }
            }

            Map<String, Object> row = new HashMap<>();
            row.put("userId", u.getUserId());
            row.put("name", u.getName());
            row.put("email", u.getEmail());
            row.put("phone", u.getPhone());
            row.put("role", u.getRole());
            row.put("lostCount", lostCount);
            row.put("foundCount", foundCount);

            result.add(row);
        }

        return ResponseEntity.ok(result);
    }
}