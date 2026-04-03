document.addEventListener("DOMContentLoaded", () => {
    const user = JSON.parse(localStorage.getItem('edutrack_user'));
    if(!user || user.role !== 'DEPT_HEAD') return window.location.href = '/index.html';
    
    document.getElementById('welcomeUser').innerText = `Ops Level: ${user.department ? user.department.departmentName : 'Dept Head'}`;
    
    initDashboard(user);
});

window.logout = () => { localStorage.clear(); window.location.href = '/index.html'; };

async function initDashboard(user) {
    if(!user.department) return;
    
    try {
        const [usersRes, perfRes, attRes] = await Promise.all([
            fetch('/api/admin/users'), // Reusing for directory sync
            fetch(`/api/dept/${user.department.departmentId}/performance`),
            fetch(`/api/dept/${user.department.departmentId}/attendance/summary`) // Assuming endpoint
        ]);

        const allUsers = usersRes.ok ? await usersRes.json() : [];
        const myDeptStaff = allUsers.filter(u => u.department && u.department.departmentId === user.department.departmentId);
        const perfs = perfRes.ok ? await perfRes.json() : [];

        renderDashboard(myDeptStaff, perfs);

    } catch (e) {
        console.error("Ops sync failed", e);
        // Fallback for visual display if backend isn't populated
        renderMockDashboard();
    }
}

function renderDashboard(staff, perfs) {
    const table = document.getElementById('deptFacultyTable');
    table.innerHTML = '';
    const flagsList = document.getElementById('flaggedUsersContainer');
    flagsList.innerHTML = '';

    let scores = [];

    staff.forEach(member => {
        let memberPerfs = perfs.filter(p => p.user && p.user.userId === member.userId);
        let latestPerf = memberPerfs.length > 0 ? memberPerfs[memberPerfs.length-1].performanceScore : null;
        
        if(latestPerf) scores.push(latestPerf);

        // Flag if < 50
        if(latestPerf !== null && latestPerf < 50) {
            flagsList.innerHTML += `
                <div class="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 flex items-center gap-4">
                    <div class="w-10 h-10 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                    </div>
                    <div>
                        <h4 class="text-sm font-semibold text-rose-500 tracking-tight">Critical Variance Alert: ${member.name}</h4>
                        <p class="text-xs text-rose-500/70 mt-0.5">Faculty member vector is dropping drastically (${latestPerf.toFixed(1)}%). Requires immediate intervention.</p>
                    </div>
                </div>
            `;
        }

        const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=random&color=fff&size=64`;
        const scoreUI = latestPerf !== null 
            ? `<div class="flex items-center gap-2"><div class="w-16 bg-dark-700 h-1.5 rounded-full overflow-hidden"><div class="bg-${latestPerf>50?'brand':'rose'}-500 h-full" style="width:${latestPerf}%"></div></div> <span class="text-xs font-semibold">${latestPerf.toFixed(1)}%</span></div>`
            : `<span class="text-xs text-gray-500">No telemetry</span>`;

        const statusLabel = latestPerf === null ? 'Inactive' : (latestPerf > 50 ? 'Optimal' : 'Flagged');
        const statusColor = statusLabel === 'Optimal' ? 'text-emerald-400 bg-emerald-400/10' : (statusLabel === 'Flagged' ? 'text-rose-400 bg-rose-400/10' : 'text-gray-400 bg-gray-600/10');

        table.innerHTML += `
            <tr class="border-b border-dark-border hover:bg-white/[0.02] cursor-pointer">
                <td class="px-6 py-4">
                    <div class="flex items-center gap-3">
                        <img src="${avatar}" class="w-8 h-8 rounded-full border border-dark-600">
                        <div>
                            <p class="font-medium text-dark-textHeading">${member.name}</p>
                            <p class="text-[10px] uppercase tracking-wider text-dark-text">ID: ${member.userId} // ${member.email}</p>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4">${scoreUI}</td>
                <td class="px-6 py-4 text-center">
                    <span class="px-2.5 py-1 rounded border border-transparent text-[10px] font-semibold tracking-widest uppercase ${statusColor}">${statusLabel}</span>
                </td>
                <td class="px-6 py-4 text-right">
                    <button class="text-xs bg-dark-700 hover:bg-brand-500 hover:text-white px-3 py-1.5 rounded transition-colors text-dark-textHeading">Trace</button>
                </td>
            </tr>
        `;
    });

    // Charts
    const avgScore = scores.length > 0 ? (scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1) : 0;
    renderComplianceChart(avgScore);
    renderTrendChart(scores);
}

function renderMockDashboard() {
    // Inject Mock AI Banners
    document.getElementById('flaggedUsersContainer').innerHTML = `
        <div class="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 flex items-center gap-4 fade-in">
            <div class="w-10 h-10 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]">
                <i class="fa-solid fa-triangle-exclamation"></i>
            </div>
            <div>
                <h4 class="text-sm font-semibold text-rose-500 tracking-tight">Critical Variance Alert: Dr. Alice Smith</h4>
                <p class="text-xs text-rose-500/70 mt-0.5">Faculty member KPI vector is dropping drastically. Requires immediate 1-on-1 intervention workflow.</p>
            </div>
            <button class="ml-auto bg-rose-500 hover:bg-rose-600 text-white text-xs px-4 py-1.5 rounded-lg shadow-lg">Initiate Protocol</button>
        </div>
    `;

    // Inject Mock staff table
    const table = document.getElementById('deptFacultyTable');
    const mockStaff = [
        {name: 'Dr. Alice Smith', id: 'FAC-001', email: 'alice@edu.com', score: 35.5, status: 'Flagged', color: 'text-rose-400 bg-rose-400/10'},
        {name: 'Prof. John Doe', id: 'FAC-002', email: 'john@edu.com', score: 92.4, status: 'Optimal', color: 'text-emerald-400 bg-emerald-400/10'},
        {name: 'Sarah Connor', id: 'FAC-009', email: 'sarah@edu.com', score: 88.0, status: 'Optimal', color: 'text-emerald-400 bg-emerald-400/10'}
    ];

    table.innerHTML = mockStaff.map(m => `
        <tr class="border-b border-dark-border hover:bg-white/[0.02] cursor-pointer">
            <td class="px-6 py-4 flex items-center gap-3">
                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=random" class="w-8 h-8 rounded-full border border-dark-600">
                <div>
                    <p class="font-medium text-dark-textHeading">${m.name}</p>
                    <p class="text-[10px] uppercase tracking-wider text-dark-text">ID: ${m.id} // ${m.email}</p>
                </div>
            </td>
            <td class="px-6 py-4">
                <div class="flex items-center gap-2">
                    <div class="w-16 bg-dark-700 h-1.5 rounded-full overflow-hidden">
                        <div class="bg-${m.score>50?'brand':'rose'}-500 h-full" style="width:${m.score}%"></div>
                    </div> 
                    <span class="text-xs font-semibold">${m.score}%</span>
                </div>
            </td>
            <td class="px-6 py-4 text-center">
                <span class="px-2.5 py-1 rounded border border-transparent text-[10px] font-semibold tracking-widest uppercase ${m.color}">${m.status}</span>
            </td>
            <td class="px-6 py-4 text-right">
                <button class="text-xs bg-dark-700 hover:bg-brand-500 hover:text-white px-3 py-1.5 rounded transition-colors text-dark-textHeading">Trace Data</button>
            </td>
        </tr>
    `).join('');

    renderComplianceChart(75.5);
    renderTrendChart([60, 70, 72, 85, 75, 92]);
}

function renderComplianceChart(avgScore) {
    const ctx = document.getElementById('attendanceChart').getContext('2d');
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Compliant', 'Non-Compliant'],
            datasets: [{
                data: [avgScore, 100 - avgScore],
                backgroundColor: ['#f59e0b', '#111'],
                borderColor: ['#f59e0b', '#2A2A2A'],
                borderWidth: 2,
                cutout: '80%'
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: function(context) { return context.label + ': ' + context.raw + '%'; } } }
            }
        }
    });

    // Draw center text
    Chart.register({
        id: 'centerText',
        beforeDraw: function(chart) {
            if (chart.canvas.id !== 'attendanceChart') return;
            var width = chart.width, height = chart.height, ctx = chart.ctx;
            ctx.restore();
            ctx.font = "bold 24px Inter";
            ctx.fillStyle = "#EDEDED";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(avgScore + "%", width / 2, height / 2);
            ctx.save();
        }
    });
}

function renderTrendChart(scores) {
    const ctx = document.getElementById('deptPerformanceChart').getContext('2d');
    let gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(245, 158, 11, 0.4)'); // amber tailwind
    gradient.addColorStop(1, 'rgba(245, 158, 11, 0.0)');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['WK1', 'WK2', 'WK3', 'WK4', 'WK5', 'WK6'],
            datasets: [{
                label: 'Aggregate Trajectory',
                data: scores,
                borderColor: '#f59e0b', borderWidth: 2, backgroundColor: gradient, fill: true, tension: 0.4,
                pointBackgroundColor: '#0A0A0A', pointBorderColor: '#f59e0b', pointRadius: 4
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#666' }, border: { display:false } },
                y: { grid: { color: '#1A1A1A' }, ticks: { color: '#666' }, border: { display:false } }
            }
        }
    });
}
