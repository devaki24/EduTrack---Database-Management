package com.edutrack.service;

import com.edutrack.model.Performance;
import com.edutrack.repository.PerformanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class PerformanceService {

    @Autowired
    private PerformanceRepository performanceRepository;

    public List<Performance> getPerformanceByUser(Integer userId) {
        return performanceRepository.findByUser_UserId(userId);
    }
    
    public List<Performance> getAllPerformance() {
        return performanceRepository.findAll();
    }

    public Performance savePerformance(Performance performance) {
        // Simple automatic score calculation: tasks_completed * 5 + feedback * 10
        double calculatedScore = (performance.getTasksCompleted() * 5) + 
                                 (performance.getFeedbackScore().doubleValue() * 10);
        performance.setPerformanceScore(BigDecimal.valueOf(Math.min(100.0, calculatedScore)));
        return performanceRepository.save(performance);
    }
}
