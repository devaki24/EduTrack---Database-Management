package com.edutrack.service;

import com.edutrack.model.Attendance;
import com.edutrack.repository.AttendanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;
    
    public List<Attendance> getAttendanceByUser(Integer userId) {
        return attendanceRepository.findByUser_UserId(userId);
    }
    
    public Attendance saveAttendance(Attendance attendance) {
        return attendanceRepository.save(attendance);
    }
    
    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }
}
