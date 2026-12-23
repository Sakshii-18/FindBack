package com.findback.findback.repository;

import com.findback.findback.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Integer> {
    List<Notification> findByRecipient_UserIdOrderByNotificationIdDesc(Integer userId);
}