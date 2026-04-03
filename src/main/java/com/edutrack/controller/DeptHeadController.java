package com.edutrack.controller;

import com.edutrack.model.Attendance;
import com.edutrack.model.Performance;
import com.edutrack.model.User;
import com.edutrack.repository.UserRepository;
import com.edutrack.service.AttendanceService;
import com.edutrack.service.PerformanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/dept-head")
public class DeptHeadController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private PerformanceService performanceService;

    @GetMapping("/{deptId}/users")
    public ResponseEntity<List<User>> getDepartmentUsers(@PathVariable Integer deptId) {
        return ResponseEntity.ok(userRepository.findByDepartment_DepartmentId(deptId));
    }

    @GetMapping("/{deptId}/attendance")
    public ResponseEntity<List<Attendance>> getDepartmentAttendance(@PathVariable Integer deptId) {
        List<User> users = userRepository.findByDepartment_DepartmentId(deptId);
        List<Attendance> allAttendance = new ArrayList<>();
        for (User u : users) {
            allAttendance.addAll(attendanceService.getAttendanceByUser(u.getUserId()));
        }
        return ResponseEntity.ok(allAttendance);
    }

    @GetMapping("/{deptId}/performance")
    public ResponseEntity<List<Performance>> getDepartmentPerformance(@PathVariable Integer deptId) {
        List<User> users = userRepository.findByDepartment_DepartmentId(deptId);
        List<Performance> allPerformance = new ArrayList<>();
        for (User u : users) {
            allPerformance.addAll(performanceService.getPerformanceByUser(u.getUserId()));
        }
        return ResponseEntity.ok(allPerformance);
    }
}
