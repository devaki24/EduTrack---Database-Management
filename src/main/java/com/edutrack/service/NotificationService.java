package com.edutrack.service;

import com.edutrack.model.Notification;
import com.edutrack.model.NotificationStatus;
import com.edutrack.model.User;
import com.edutrack.repository.NotificationRepository;
import com.edutrack.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    public List<Notification> getNotificationsForUser(Integer userId) {
        return notificationRepository.findByUser_UserId(userId);
    }
    
    public List<Notification> getUnreadNotificationsForUser(Integer userId) {
        return notificationRepository.findByUser_UserIdAndStatus(userId, NotificationStatus.UNREAD);
    }

    public void createNotification(Integer userId, String message) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setMessage(message);
        notification.setStatus(NotificationStatus.UNREAD);
        notificationRepository.save(notification);
    }
    
    public void markAsRead(Integer notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notification.setStatus(NotificationStatus.READ);
        notificationRepository.save(notification);
    }
}
