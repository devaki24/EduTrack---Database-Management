package com.edutrack.controller;

import com.edutrack.model.Attendance;
import com.edutrack.model.Notification;
import com.edutrack.model.Performance;
import com.edutrack.service.AttendanceService;
import com.edutrack.service.NotificationService;
import com.edutrack.service.PerformanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/faculty")
public class FacultyController {

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private PerformanceService performanceService;

    @Autowired
    private NotificationService notificationService;

    @GetMapping("/{userId}/attendance")
    public ResponseEntity<List<Attendance>> getAttendance(@PathVariable Integer userId) {
        return ResponseEntity.ok(attendanceService.getAttendanceByUser(userId));
    }

    @PostMapping("/attendance")
    public ResponseEntity<Attendance> saveAttendance(@RequestBody Attendance attendance) {
        return ResponseEntity.ok(attendanceService.saveAttendance(attendance));
    }

    @GetMapping("/{userId}/performance")
    public ResponseEntity<List<Performance>> getPerformance(@PathVariable Integer userId) {
        return ResponseEntity.ok(performanceService.getPerformanceByUser(userId));
    }
    
    @PostMapping("/performance")
    public ResponseEntity<Performance> savePerformance(@RequestBody Performance performance) {
        return ResponseEntity.ok(performanceService.savePerformance(performance));
    }

    @GetMapping("/{userId}/notifications")
    public ResponseEntity<List<Notification>> getNotifications(@PathVariable Integer userId) {
        return ResponseEntity.ok(notificationService.getUnreadNotificationsForUser(userId));
    }
}
