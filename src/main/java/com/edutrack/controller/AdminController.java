package com.edutrack.controller;

import com.edutrack.model.Attendance;
import com.edutrack.model.Performance;
import com.edutrack.model.User;
import com.edutrack.service.AttendanceService;
import com.edutrack.service.PerformanceService;
import com.edutrack.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private PerformanceService performanceService;

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/attendance")
    public ResponseEntity<List<Attendance>> getAllAttendance() {
        return ResponseEntity.ok(attendanceService.getAllAttendance());
    }

    @Autowired
    private com.edutrack.repository.DepartmentRepository departmentRepository;

    @GetMapping("/performance")
    public ResponseEntity<List<Performance>> getAllPerformance() {
        return ResponseEntity.ok(performanceService.getAllPerformance());
    }

    @PostMapping("/users")
    public ResponseEntity<User> createUser(@RequestBody User user) {
        return ResponseEntity.ok(userRepository.save(user));
    }

    @PostMapping("/departments")
    public ResponseEntity<com.edutrack.model.Department> createDepartment(@RequestBody com.edutrack.model.Department dept) {
        return ResponseEntity.ok(departmentRepository.save(dept));
    }
}
