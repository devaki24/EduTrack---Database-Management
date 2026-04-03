-- data.sql
INSERT IGNORE INTO departments (department_id, department_name) VALUES 
(1, 'Computer Science'),
(2, 'Electrical Engineering');

-- Passwords should ideally be hashed if using Spring Security, but for simplicity we will handle it in auth service
-- Or assuming plain text password first if simple authentication is desired. Let's assume plain text 'password' for demo
INSERT IGNORE INTO users (user_id, name, email, password, role, department_id) VALUES 
(1, 'Admin', 'admin@edutrack.com', 'admin', 'ADMIN', NULL),
(2, 'Dr. Alice', 'alice@edutrack.com', 'alice', 'DEPT_HEAD', 1),
(3, 'Bob Faculty', 'bob@edutrack.com', 'bob', 'FACULTY', 1);

INSERT IGNORE INTO attendance (attendance_id, user_id, date, status) VALUES 
(1, 3, '2023-10-01', 'PRESENT');

INSERT IGNORE INTO performance (performance_id, user_id, month, tasks_completed, feedback_score, performance_score) VALUES 
(1, 3, '2023-10', 10, 4.5, 90.0);
