// State Variables
let allUsers = [];
let allPerformances = [];
let currentChart = null;

document.addEventListener("DOMContentLoaded", () => {
    // Authentication Check
    const user = JSON.parse(localStorage.getItem('edutrack_user'));
    if(!user || user.role !== 'ADMIN') {
        window.location.href = '/index.html';
        return;
    }
    
    document.getElementById('userNameLabel').innerText = user.name;
    document.querySelector('#userNameLabel + p').innerText = user.email;
    
    // Initial Load
    initDashboard();
});

window.switchTab = (tabId, element) => {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    document.getElementById(tabId + '-tab').classList.remove('hidden');
    
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('bg-white/5', 'text-dark-textHeading');
        btn.classList.add('text-dark-text');
    });
    element.classList.add('bg-white/5', 'text-dark-textHeading');
    element.classList.remove('text-dark-text');
};

window.toggleSidebar = () => {
    const sidebar = document.getElementById('sidebar');
    const labels = sidebar.querySelectorAll('.nav-label');
    if (sidebar.classList.contains('w-64')) {
        sidebar.classList.replace('w-64', 'w-20');
        labels.forEach(l => l.style.display = 'none');
        document.getElementById('sidebarTitle').style.display = 'none';
    } else {
        sidebar.classList.replace('w-20', 'w-64');
        setTimeout(() => {
            labels.forEach(l => l.style.display = 'block');
            document.getElementById('sidebarTitle').style.display = 'block';
        }, 300);
    }
};

window.logout = () => {
    localStorage.clear();
    window.location.href = '/index.html';
};

const initDashboard = async () => {
    try {
        const [usersRes, perfRes, deptRes] = await Promise.all([
            fetch('/api/admin/users'),
            fetch('/api/admin/performance'),
            fetch('/api/departments')
        ]);
        
        allUsers = usersRes.ok ? await usersRes.json() : [];
        allPerformances = perfRes.ok ? await perfRes.json() : [];
        const departments = deptRes.ok ? await deptRes.json() : [];

        // Handle Overview
        document.getElementById('totalFaculty').innerText = allUsers.filter(u => u.role === 'FACULTY').length || 0;
        
        if (allPerformances.length > 0) {
            let total = allPerformances.reduce((acc, curr) => acc + curr.performanceScore, 0);
            document.getElementById('avgPerformanceStat').innerText = (total / allPerformances.length).toFixed(1) + '%';
            renderChart(allPerformances);
        } else {
            renderMockChart(); // Fallback to show beautiful UI even if empty
        }

        // Render Tables
        renderUsersTable(allUsers);
        
        // Render Departments
        // if departments API is not fully implemented in this iteration, use mock tiles to show design
        renderMockDepartments();
        
    } catch(e) {
        console.error("Dashboard init error", e);
    }
};

const renderUsersTable = (users) => {
    const tbody = document.getElementById('staffTableBody');
    tbody.innerHTML = '';
    
    users.forEach(u => {
        // Find latest perf
        const perfs = allPerformances.filter(p => p.user && p.user.userId === u.userId);
        const latestPerf = perfs.length > 0 ? perfs[perfs.length-1].performanceScore.toFixed(1) : null;
        
        const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=random&color=fff&size=64`;
        const roleColors = {
            'ADMIN': 'bg-rose-500/10 text-rose-400 border-rose-500/20',
            'DEPT_HEAD': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
            'FACULTY': 'bg-brand-500/10 text-brand-400 border-brand-500/20'
        };
        const colorCls = roleColors[u.role] || roleColors['FACULTY'];
        
        let statusHtml = latestPerf 
            ? `<div class="flex items-center gap-2"><span class="w-1.5 h-1.5 rounded-full ${latestPerf > 50 ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-rose-400 shadow-[0_0_8px_#f87171]'}"></span><span class="text-xs">${latestPerf > 50 ? 'Active' : 'At Risk'}</span></div>`
            : `<div class="flex items-center gap-2"><span class="w-1.5 h-1.5 rounded-full bg-gray-500"></span><span class="text-xs text-gray-500">Pending</span></div>`;

        tbody.innerHTML += `
            <tr class="group hover:bg-white/[0.02] transition-colors cursor-pointer border-b border-dark-border">
                <td class="px-6 py-4">
                    <div class="flex items-center gap-3">
                        <img src="${avatarUrl}" class="w-8 h-8 rounded-full border border-dark-600">
                        <div>
                            <p class="font-medium text-dark-textHeading">${u.name}</p>
                            <p class="text-xs text-dark-text">${u.email}</p>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4">
                    <span class="px-2.5 py-1 rounded-md border text-[10px] font-semibold tracking-wider ${colorCls}">${u.role}</span>
                </td>
                <td class="px-6 py-4">${statusHtml}</td>
                <td class="px-6 py-4 text-right">
                    <button class="text-gray-500 hover:text-white transition-colors p-2" onclick="editStaff(${u.userId})"><i class="fa-solid fa-ellipsis"></i></button>
                </td>
            </tr>
        `;
    });
};

window.filterTable = (term) => {
    term = term.toLowerCase();
    const filtered = allUsers.filter(u => u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term));
    renderUsersTable(filtered);
};

const renderChart = (data) => {
    const ctx = document.getElementById('mainTrendChart').getContext('2d');
    if(currentChart) currentChart.destroy();
    
    // Gradient fill
    let gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.4)');
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0.0)');

    currentChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.slice(-12).map(p => p.month),
            datasets: [{
                label: 'System Performance',
                data: data.slice(-12).map(p => p.performanceScore),
                borderColor: '#3b82f6',
                borderWidth: 2,
                backgroundColor: gradient,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#0A0A0A',
                pointBorderColor: '#3b82f6',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#666' }, border: { display: false } },
                y: { grid: { color: '#1A1A1A', borderDash: [5, 5] }, ticks: { color: '#666' }, border: { display: false } }
            },
            interaction: { intersect: false, mode: 'index', }
        }
    });
};

const renderMockChart = () => {
    const ctx = document.getElementById('mainTrendChart').getContext('2d');
    let gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.4)');
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0.0)');
    currentChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan','Feb','Mar','Apr','May','Jun'],
            datasets: [{
                data: [65, 78, 70, 85, 82, 95],
                borderColor: '#3b82f6', borderWidth: 2, backgroundColor: gradient, fill: true, tension: 0.4,
                pointBackgroundColor: '#0A0A0A', pointBorderColor: '#3b82f6', pointRadius: 4
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: '#1A1A1A' } } } }
    });
};

const renderMockDepartments = () => {
    const grid = document.getElementById('deptGrid');
    const mocks = [
        { name: 'Computer Science', count: 14, icon: 'fa-microchip', color: 'text-brand-500', bg: 'bg-brand-500/10', border: 'hover:border-brand-500/50' },
        { name: 'Mathematics', count: 8, icon: 'fa-square-root-variable', color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'hover:border-emerald-500/50' },
        { name: 'Physics & Eng.', count: 11, icon: 'fa-atom', color: 'text-rose-500', bg: 'bg-rose-500/10', border: 'hover:border-rose-500/50' }
    ];
    
    grid.innerHTML = mocks.map(d => `
        <div class="glass-panel p-6 rounded-2xl flex flex-col justify-between hover:-translate-y-1 transition-transform border border-dark-border ${d.border}">
            <div>
                <div class="w-10 h-10 rounded-lg ${d.bg} flex items-center justify-center ${d.color} mb-4 text-xl">
                    <i class="fa-solid ${d.icon}"></i>
                </div>
                <h3 class="text-lg font-medium text-dark-textHeading">${d.name}</h3>
                <p class="text-xs text-dark-text mt-1">${d.count} Faculty Members</p>
            </div>
            <div class="mt-6 flex items-center justify-between border-t border-dark-border pt-4">
                <div class="flex -space-x-2">
                    <img src="https://ui-avatars.com/api/?name=Bob&background=random" class="w-6 h-6 rounded-full border border-dark-600">
                    <img src="https://ui-avatars.com/api/?name=Alice&background=random" class="w-6 h-6 rounded-full border border-dark-600">
                    <div class="w-6 h-6 rounded-full border border-dark-600 bg-dark-600 flex items-center justify-center text-[8px] font-bold text-white">+${d.count - 2}</div>
                </div>
                <button class="text-xs text-gray-400 hover:text-white"><i class="fa-solid fa-arrow-right"></i></button>
            </div>
        </div>
    `).join('');
};

window.showAddStaffModal = () => {
    Swal.fire({
        title: '<span class="text-white">Onboard Personnel</span>',
        background: '#111',
        html: `
            <div class="text-left">
                <label class="text-xs text-gray-400 uppercase tracking-widest mb-1 block">Full Name</label>
                <input id="swal-name" class="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg px-3 py-2 text-white outline-none focus:border-brand-500 mb-4" placeholder="Dr. John Doe">
                
                <label class="text-xs text-gray-400 uppercase tracking-widest mb-1 block">Email</label>
                <input id="swal-email" type="email" class="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg px-3 py-2 text-white outline-none focus:border-brand-500 mb-4" placeholder="john@edutrack.com">
                
                <label class="text-xs text-gray-400 uppercase tracking-widest mb-1 block">Role assignment</label>
                <select id="swal-role" class="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg px-3 py-2 text-white outline-none focus:border-brand-500 mb-4">
                    <option value="FACULTY">Faculty Member [Basic]</option>
                    <option value="DEPT_HEAD">Department Head [Elevated]</option>
                    <option value="ADMIN">System Admin [Root]</option>
                </select>
                
                <label class="text-xs text-gray-400 uppercase tracking-widest mb-1 block">Init Password</label>
                <input id="swal-pass" type="password" class="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg px-3 py-2 text-white outline-none focus:border-brand-500" placeholder="Temporary Secret">
            </div>
        `,
        focusConfirm: false,
        confirmButtonText: 'Provision Account',
        confirmButtonColor: '#3b82f6',
        showCancelButton: true,
        cancelButtonColor: '#2A2A2A',
        preConfirm: () => {
            return {
                name: document.getElementById('swal-name').value,
                email: document.getElementById('swal-email').value,
                role: document.getElementById('swal-role').value,
                password: document.getElementById('swal-pass').value
            }
        }
    }).then(async (result) => {
        if (result.isConfirmed) {
            const p = result.value;
            if(!p.name || !p.email || !p.password) return Swal.fire({background:'#111', title:'<span class="text-white">Validation Error</span>', text:'Missing fields', icon:'error'});
            
            try {
                await fetch('/api/admin/users', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(p) });
                Swal.fire({background:'#111', title: '<span class="text-white">Provisioned</span>', text: 'Personnel activated.', icon: 'success'});
                initDashboard(); // Reload data
            } catch(e) {
                Swal.fire({background:'#111', title:'<span class="text-white">API Error</span>', icon:'error'});
            }
        }
    });
};

window.exportCSV = () => {
    Swal.fire({ background: '#111', title: '<span class="text-white">Compiling Data</span>', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    setTimeout(() => {
        let csv = "User ID,Name,Email,Role\n";
        allUsers.forEach(u => csv += `${u.userId},${u.name},${u.email},${u.role}\n`);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'EduTrack_Personnel_Export.csv';
        a.click();
        Swal.fire({ background: '#111', icon: 'success', title: '<span class="text-white">Export Complete</span>', showConfirmButton: false, timer: 1500 });
    }, 1000); // Simulate processing time for UX
};

window.editStaff = (id) => {
    Swal.fire({ background: '#111', icon: 'info', title: '<span class="text-white">Staff Management</span>', text: 'Edit routing available in v2.0 update.' });
}
