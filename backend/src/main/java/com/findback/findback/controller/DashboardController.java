package com.findback.findback.controller;

import com.findback.findback.entity.FoundReport;
import com.findback.findback.entity.LostReport;
import com.findback.findback.entity.User;
import com.findback.findback.repository.FoundReportRepository;
import com.findback.findback.repository.LostReportRepository;
import com.findback.findback.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.findback.findback.entity.Notification;
import com.findback.findback.repository.NotificationRepository;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LostReportRepository lostReportRepository;

    @Autowired
    private FoundReportRepository foundReportRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @GetMapping("/user")
    public ResponseEntity<?> getUserDashboard(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        List<LostReport> lostList = lostReportRepository.findByUser_UserIdOrderByLostDateDesc(user.getUserId());

        List<FoundReport> foundList = foundReportRepository.findByUser_UserIdOrderByCreatedAtDesc(user.getUserId());

        List recentReports = new ArrayList();

        for (LostReport l : lostList) {
            Map row = new HashMap();
            row.put("id", l.getLostReportId());
            row.put("type", "Lost");
            row.put("documentType", l.getDocumentType() != null ? l.getDocumentType() : "");
            row.put("documentName", l.getDocumentName() != null ? l.getDocumentName() : "");
            row.put("date", l.getLostDate() != null ? l.getLostDate().toString() : "");
            row.put("location", l.getLostLocation() != null ? l.getLostLocation() : "");
            row.put("status", l.getStatus() != null ? l.getStatus() : "Open");
            recentReports.add(row);
        }

        for (FoundReport f : foundList) {
            Map row = new HashMap();
            row.put("id", f.getFoundReportId());
            row.put("type", "Found");
            row.put("documentType", f.getDocumentType() != null ? f.getDocumentType() : "");
            row.put("documentName", f.getDocumentName() != null ? f.getDocumentName() : "");
            row.put("date", f.getFoundDate() != null ? f.getFoundDate().toString() : "");
            row.put("location", f.getFoundLocation() != null ? f.getFoundLocation() : "");
            row.put("status", f.getStatus() != null ? f.getStatus() : "Open");
            recentReports.add(row);
        }

        recentReports.sort((a, b) -> {
            Map m1 = (Map) a;
            Map m2 = (Map) b;
            String d1 = m1.get("date") != null ? m1.get("date").toString() : "";
            String d2 = m2.get("date") != null ? m2.get("date").toString() : "";
            return d2.compareTo(d1);
        });

        if (recentReports.size() > 5) {
            recentReports = recentReports.subList(0, 5);
        }

        List<Notification> notificationList = notificationRepository
                .findByRecipient_UserIdOrderByNotificationIdDesc(user.getUserId());

        int unreadCount = 0;
        List recentNotifications = new ArrayList();

        for (Notification n : notificationList) {
            if (!Boolean.TRUE.equals(n.getIsRead())) {
                unreadCount++;
            }
            if (recentNotifications.size() < 5) {
                Map row = new HashMap();
                row.put("notificationId", n.getNotificationId());
                row.put("message", n.getMessage() != null ? n.getMessage() : "");
                row.put("notificationType", n.getNotificationType() != null ? n.getNotificationType() : "");
                row.put("isRead", Boolean.TRUE.equals(n.getIsRead()));
                recentNotifications.add(row);
            }
        }

        Map response = new HashMap();
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        response.put("lostReportsCount", lostList.size());
        response.put("foundReportsCount", foundList.size());
        response.put("unreadNotificationsCount", unreadCount);
        response.put("recentNotifications", recentNotifications);
        response.put("recentReports", recentReports);

        return ResponseEntity.ok(response);
    }
}