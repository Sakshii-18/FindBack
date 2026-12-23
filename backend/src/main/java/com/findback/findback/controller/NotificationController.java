package com.findback.findback.controller;

import com.findback.findback.dto.NotificationRequest;
import com.findback.findback.entity.Notification;
import com.findback.findback.entity.User;
import com.findback.findback.repository.NotificationRepository;
import com.findback.findback.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    // 1. Admin sends a notification
    @PostMapping("/api/admin/notifications")
    public ResponseEntity<?> sendNotification(
            @RequestParam Integer adminId,
            @RequestBody NotificationRequest request) {

        User admin = userRepository.findById(adminId).orElse(null);
        User recipient = userRepository.findById(request.getRecipientUserId()).orElse(null);

        if (admin == null || recipient == null) {
            return ResponseEntity.badRequest().body("Admin or recipient user not found");
        }

        Notification notification = new Notification();
        notification.setSenderAdmin(admin);
        notification.setRecipient(recipient);
        notification.setMessage(request.getMessage());
        notification.setNotificationType(request.getNotificationType());
        notification.setIsRead(false);

        return ResponseEntity.ok(notificationRepository.save(notification));
    }

    // 2. User views their own notifications (newest first)
    @GetMapping("/api/notifications/my")
    public ResponseEntity<List<Notification>> getMyNotifications(@RequestParam Integer userId) {
        return ResponseEntity.ok(
            notificationRepository.findByRecipient_UserIdOrderByNotificationIdDesc(userId)
        );
    }

    // 3. User marks a notification as read (with ownership check)
    @PutMapping("/api/notifications/{id}/read")
    public ResponseEntity<?> markAsRead(
            @PathVariable Integer id,
            @RequestParam Integer userId) {

        Notification notification = notificationRepository.findById(id).orElse(null);
        if (notification == null) {
            return ResponseEntity.notFound().build();
        }
        if (!notification.getRecipient().getUserId().equals(userId)) {
            return ResponseEntity.status(403).body("Forbidden: you do not own this notification");
        }

        notification.setIsRead(true);
        return ResponseEntity.ok(notificationRepository.save(notification));
    }
}