document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;
            const btn = loginForm.querySelector("button");
            btn.innerHTML = `<span class="spinner-border spinner-border-sm"></span> Signing In...`;
            
            try {
                const req = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({email, password})
                });
                
                if(req.ok) {
                    const user = await req.json();
                    localStorage.setItem('edutrack_user', JSON.stringify(user));
                    
                    Swal.fire({
                        title: 'Authenticated',
                        text: 'Redirecting to your dashboard...',
                        icon: 'success',
                        timer: 1500,
                        showConfirmButton: false
                    }).then(() => {
                        if(user.role === 'ADMIN') window.location.href = '/admin_dashboard.html';
                        else if(user.role === 'FACULTY') window.location.href = '/faculty_dashboard.html';
                        else if(user.role === 'DEPT_HEAD') window.location.href = '/dept_head_dashboard.html';
                    });
                } else {
                    Swal.fire('Access Denied', 'Invalid Credentials. Try admin@edutrack.com / admin', 'error');
                    btn.innerHTML = `<i class="fa-solid fa-lock"></i> Establish Connection`;
                }
            } catch (err) {
                Swal.fire('Connection Error', 'Backend API is currently unreachable. Start Spring Boot.', 'error');
                btn.innerHTML = `<i class="fa-solid fa-lock"></i> Establish Connection`;
            }
        });
    }
});
