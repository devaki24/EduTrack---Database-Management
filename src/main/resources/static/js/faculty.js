document.addEventListener("DOMContentLoaded", () => {
    const user = JSON.parse(localStorage.getItem('edutrack_user'));
    if(!user || user.role !== 'FACULTY') return window.location.href = '/index.html';
    
    document.getElementById('welcomeUser').innerText = `Welcome, ${user.name.split(' ')[0]}`;
    initDashboard(user.userId);

    // Form Event Listeners
    document.getElementById('attendanceForm').addEventListener('submit', (e) => submitAttendance(e, user.userId));
    document.getElementById('perfForm').addEventListener('submit', (e) => submitPerformance(e, user.userId));
});

window.logout = () => { localStorage.clear(); window.location.href = '/index.html'; };

async function initDashboard(userId) {
    try {
        const perfRes = await fetch(`/api/faculty/${userId}/performance`);
        let perfs = perfRes.ok ? await perfRes.json() : [];

        if (perfs && perfs.length > 0) {
            const latest = perfs[perfs.length-1];
            document.getElementById('myScore').innerText = latest.performanceScore.toFixed(1) + '%';
            renderChart(perfs);
        } else {
            document.getElementById('myScore').innerText = 'N/A';
            renderMockChart();
        }

        // Fetch notifications
        const notifRes = await fetch(`/api/faculty/${userId}/notifications`);
        let notifs = notifRes.ok ? await notifRes.json() : [];
        const nList = document.getElementById('notifList');
        document.getElementById('notifCount').innerText = notifs.length;
        
        if(notifs.length === 0) {
            nList.innerHTML = `<p class="text-xs text-gray-500 italic">No operational alerts.</p>`;
        } else {
            nList.innerHTML = notifs.map(n => `
                <div class="p-3 bg-dark-700/30 border border-dark-border rounded-xl flex items-start gap-3">
                    <i class="fa-solid fa-circle-exclamation text-brand-500 mt-0.5"></i>
                    <div>
                        <p class="text-xs text-dark-textHeading">${n.message}</p>
                        <p class="text-[10px] text-gray-500 mt-1">${new Date(n.date).toLocaleDateString()}</p>
                    </div>
                </div>
            `).join('');
        }

    } catch (e) { console.error("Error loading faculty data", e); }
}

let perfChart;
function renderChart(data) {
    const ctx = document.getElementById('myPerformanceChart').getContext('2d');
    if(perfChart) perfChart.destroy();

    let gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(16, 185, 129, 0.4)');
    gradient.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

    perfChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(d => d.month),
            datasets: [{
                label: 'KPI Score', data: data.map(d => d.performanceScore),
                borderColor: '#10b981', borderWidth: 2, backgroundColor: gradient, fill: true, tension: 0.4,
                pointBackgroundColor: '#0A0A0A', pointBorderColor: '#10b981', pointRadius: 4
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#666' }, border: { display:false } },
                y: { grid: { color: '#1A1A1A' }, ticks: { color: '#666' }, border: { display:false }, suggestedMin: 0, suggestedMax: 100 }
            }
        }
    });
}

function renderMockChart() {
    const ctx = document.getElementById('myPerformanceChart').getContext('2d');
    let gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(16, 185, 129, 0.4)');
    gradient.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
    perfChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan','Feb','Mar','Apr'],
            datasets: [{
                label: 'KPI Score', data: [70, 75, 74, 82],
                borderColor: '#10b981', borderWidth: 2, backgroundColor: gradient, fill: true, tension: 0.4,
                pointBackgroundColor: '#0A0A0A', pointBorderColor: '#10b981', pointRadius: 4
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: '#1A1A1A' }, suggestedMin:0, suggestedMax:100 } } }
    });
}

async function submitAttendance(e, userId) {
    e.preventDefault();
    const payload = {
        user: { userId: userId },
        date: document.getElementById('aDate').value,
        status: document.getElementById('aStatus').value,
        remarks: "Self-logged from Vercel UI"
    };

    try {
        await fetch('/api/faculty/attendance', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) });
        Swal.fire({background:'#111', title:'<span class="text-white">Ledger Updated</span>', icon:'success', timer:1500, showConfirmButton:false});
        e.target.reset();
    } catch(err) {
        Swal.fire({background:'#111', title:'<span class="text-white">API Fault</span>', icon:'error'});
    }
}

async function submitPerformance(e, userId) {
    e.preventDefault();
    const payload = {
        user: { userId: userId },
        month: document.getElementById('pMonth').value,
        tasksCompleted: parseInt(document.getElementById('pTasks').value),
        feedbackScore: 10 // Baseline automated
    };

    try {
        await fetch('/api/faculty/performance', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) });
        Swal.fire({background:'#111', title:'<span class="text-white">Analytics Updated</span>', icon:'success', timer:1500, showConfirmButton:false});
        e.target.reset();
        initDashboard(userId);
    } catch(err) {
        Swal.fire({background:'#111', title:'<span class="text-white">API Fault</span>', icon:'error'});
    }
}
