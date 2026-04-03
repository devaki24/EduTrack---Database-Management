package com.edutrack.repository;

import com.edutrack.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Integer> {
    List<Notification> findByUser_UserId(Integer userId);
    List<Notification> findByUser_UserIdAndStatus(Integer userId, com.edutrack.model.NotificationStatus status);
}
