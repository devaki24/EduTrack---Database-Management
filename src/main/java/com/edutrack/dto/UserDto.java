package com.edutrack.dto;

import com.edutrack.model.Role;
import com.edutrack.model.User;

public class UserDto {
    private Integer userId;
    private String name;
    private String email;
    private Role role;
    private Integer departmentId;
    
    public UserDto(User user) {
        this.userId = user.getUserId();
        this.name = user.getName();
        this.email = user.getEmail();
        this.role = user.getRole();
        if (user.getDepartment() != null) {
            this.departmentId = user.getDepartment().getDepartmentId();
        }
    }

    public Integer getUserId() { return userId; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public Role getRole() { return role; }
    public Integer getDepartmentId() { return departmentId; }
}
