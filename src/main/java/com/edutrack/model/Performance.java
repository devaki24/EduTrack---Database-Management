package com.edutrack.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "performance")
public class Performance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "performance_id")
    private Integer performanceId;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 20)
    private String month;

    @Column(name = "tasks_completed")
    private Integer tasksCompleted = 0;

    @Column(name = "feedback_score", precision = 5, scale = 2)
    private BigDecimal feedbackScore = BigDecimal.ZERO;

    @Column(name = "performance_score", precision = 5, scale = 2)
    private BigDecimal performanceScore = BigDecimal.ZERO;

    public Performance() {}

    public Integer getPerformanceId() { return performanceId; }
    public void setPerformanceId(Integer performanceId) { this.performanceId = performanceId; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }

    public Integer getTasksCompleted() { return tasksCompleted; }
    public void setTasksCompleted(Integer tasksCompleted) { this.tasksCompleted = tasksCompleted; }

    public BigDecimal getFeedbackScore() { return feedbackScore; }
    public void setFeedbackScore(BigDecimal feedbackScore) { this.feedbackScore = feedbackScore; }

    public BigDecimal getPerformanceScore() { return performanceScore; }
    public void setPerformanceScore(BigDecimal performanceScore) { this.performanceScore = performanceScore; }
}
