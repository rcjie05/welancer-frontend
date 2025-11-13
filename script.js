// ------------------------------------------------------------
//  DATA (mock DB)
// ------------------------------------------------------------
let MOCK_TASKS = [
    { id: 1, title: "Design Landing Page Mockup", assignedTo: "member", status: "complete", userId: 4, projectId: 1, contribution: 100 },
    { id: 2, title: "Develop Leaderboard Algorithm", assignedTo: "manager", status: "inprogress", userId: 2, projectId: 2, contribution: 80 },
    { id: 3, title: "Write Capstone Chapter 2 (RRL)", assignedTo: "member", status: "pending", userId: 4, projectId: 1, contribution: 40 },
    { id: 4, title: "Setup Laravel Development Environment", assignedTo: "manager", status: "complete", userId: 5, projectId: 3, contribution: 100 },
    { id: 5, title: "Prototype UI/UX Wireframes", assignedTo: "member", status: "inprogress", userId: 3, projectId: 1, contribution: 70 }
];

let MOCK_LEADERBOARD = [
    { name: "Charles V.", score: 980, rank: 3, id: 1, completedTasks: 0, username: "charles", password: "password", role: "member" },
    { name: "Jay-em R.", score: 1100, rank: 2, id: 2, completedTasks: 1, username: "manager", password: "password", role: "manager" },
    { name: "Rcjie V.", score: 750, rank: 4, id: 3, completedTasks: 0, username: "rcjie", password: "password", role: "member" },
    { name: "John Clarence", score: 1250, rank: 1, id: 4, completedTasks: 1, username: "member", password: "password", role: "member" },
    { name: "Johannes T.", score: 620, rank: 5, id: 5, completedTasks: 1, username: "johannes", password: "password", role: "member" }
];

const MOCK_PROJECTS = [
    { id: 1, name: "WeLancer Capstone System", status: "In Progress", deadline: "2025-05-15", team: "Team Hercules" },
    { id: 2, name: "Marketing Campaign Q4", status: "Pending", deadline: "2025-11-30", team: "Marketing Group" },
    { id: 3, name: "Website Re-design 2026", status: "Complete", deadline: "2024-12-01", team: "Web Dev" },
    { id: 4, name: "HR Policy Documentation", status: "In Progress", deadline: "2025-02-28", team: "HR Team" }
];

let currentUserRole = '';
let currentUserId = 0;
let currentPage = 'dashboard';

// ------------------------------------------------------------
//  UTILITIES
// ------------------------------------------------------------
function getStatusBadge(status) {
    const map = {
        pending: { txt: 'Pending', cls: 'status-pending' },
        inprogress: { txt: 'In Progress', cls: 'status-inprogress' },
        complete: { txt: 'Complete', cls: 'status-complete' }
    };
    const b = map[status] || map.pending;
    return `<span class="status-badge ${b.cls}">${b.txt}</span>`;
}

function getUserNameById(id) {
    return MOCK_LEADERBOARD.find(u => u.id === id)?.name || 'N/A';
}

// ------------------------------------------------------------
//  MODAL
// ------------------------------------------------------------
function openModal(title, html) {
    const modal = document.getElementById('prototype-modal');
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-content').innerHTML = html;
    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('prototype-modal').style.display = 'none';
}

// ------------------------------------------------------------
//  TASK & PROJECT ACTIONS
// ------------------------------------------------------------
function viewTaskDetails(id) {
    const task = MOCK_TASKS.find(t => t.id === id);
    if (!task) return;

    const project = MOCK_PROJECTS.find(p => p.id === task.projectId);
    const assigned = getUserNameById(task.userId);
    const hint = currentUserRole === 'manager'
        ? `It’s not about being the best. It’s about being better than you were yesterday.`
        : `You can see exactly where **your task** stands, who it belongs to, and the quality of work you’ve submitted.`;

    const content = `
        <p><strong>Task:</strong> ${task.title}</p>
        <p><strong>Project:</strong> ${project?.name || '—'} <em>(${project?.team || ''})</em></p>
        <p><strong>Assigned to:</strong> ${assigned}</p>
        <p><strong>Status:</strong> ${getStatusBadge(task.status)}</p>
        <p><strong>Contribution Quality:</strong> ${task.contribution}%</p>
        <hr style="margin:20px 0; border:none; border-top:1px solid #ddd;">
        <p class="role-hint" style="font-size:0.94rem; line-height:1.5;">${hint}</p>
    `;

    openModal(`Task #${task.id} – ${task.title}`, content);
}

function viewProjectTasks(projectId) {
    const project = MOCK_PROJECTS.find(p => p.id === projectId);
    if (!project) return;

    const projectTasks = MOCK_TASKS.filter(t => t.projectId === projectId);
    let taskList = '<ul style="margin:10px 0; padding-left:20px;">';
    if (projectTasks.length === 0) {
        taskList += '<li>No tasks yet.</li>';
    } else {
        projectTasks.forEach(t => {
            taskList += `<li>${t.title} – ${getStatusBadge(t.status)}</li>`;
        });
    }
    taskList += '</ul>';

    openModal(`Project: ${project.name}`, `
        <p><strong>Team:</strong> ${project.team}</p>
        <p><strong>Deadline:</strong> ${project.deadline}</p>
        <p><strong>Status:</strong> ${getStatusBadge(project.status.toLowerCase().replace(' ', ''))}</p>
        <hr style="margin:15px 0;">
        <strong>Tasks:</strong>${taskList}
    `);
}

function completeTask(taskId) {
    const task = MOCK_TASKS.find(t => t.id === taskId);
    if (!task || task.status === 'complete' || task.userId !== currentUserId) {
        openModal('Task Status', `<p>Task <strong>"${task?.title || ''}"</strong> ${task?.status === 'complete' ? 'is already complete.' : 'is not assigned to you.'}</p>`);
        return;
    }

    task.status = 'complete';
    task.contribution = 100;

    const user = MOCK_LEADERBOARD.find(u => u.id === currentUserId);
    if (user) {
        user.score += 50;
        user.completedTasks += 1;
    }

    loadDashboard(currentPage);
    openModal('Task Completed!', `<p>Task <strong>"${task.title}"</strong> is marked complete. Your score increased by 50 points!</p>`);
}

function assignNewTask() {
    if (currentUserRole !== 'manager') {
        openModal('Access Denied', '<p>Only Managers can assign new tasks.</p>');
        return;
    }

    const members = MOCK_LEADERBOARD.filter(u => u.role === 'member')
        .map(u => `<option value="${u.id}">${u.name}</option>`).join('');

    const projects = MOCK_PROJECTS
        .map(p => `<option value="${p.id}">${p.name}</option>`).join('');

    const content = `
        <form onsubmit="event.preventDefault(); submitAssignTask(this);">
            <div class="input-group">
                <label>Task Title</label>
                <input type="text" id="task-title" required placeholder="e.g., Develop API Endpoints">
            </div>
            <div class="input-group">
                <label>Assign To</label>
                <select id="task-user" required>${members}</select>
            </div>
            <div class="input-group">
                <label>Project</label>
                <select id="task-project" required>${projects}</select>
            </div>
            <button class="btn-primary" type="submit" style="width:auto;margin-top:15px;">Assign Task</button>
        </form>
    `;

    openModal('Assign New Task', content);
}
function submitAssignTask(form) {
    const title   = form.elements['task-title'].value.trim();
    const userId  = parseInt(form.elements['task-user'].value);
    const projId  = parseInt(form.elements['task-project'].value);

    if (!title || !userId || !projId) {
        openModal('Error', '<p>All fields are required.</p>');
        return;
    }

    const newId = MOCK_TASKS.length + 1;
    MOCK_TASKS.push({
        id: newId,
        title,
        assignedTo: 'member',
        status: 'pending',
        userId,
        projectId: projId,
        contribution: 0
    });

    closeModal();
    loadDashboard(currentPage);
    openModal('Success', `<p>Task <strong>"${title}"</strong> assigned to <strong>${getUserNameById(userId)}</strong>.</p>`);
}

function startNewProject() {
    if (currentUserRole !== 'manager') {
        openModal('Access Denied', '<p>Only Managers can start projects.</p>');
        return;
    }

    const content = `
        <form onsubmit="event.preventDefault(); submitNewProject(this);">
            <div class="input-group"><label>Project Name</label><input type="text" id="proj-name" required></div>
            <div class="input-group"><label>Team</label><input type="text" id="proj-team" required></div>
            <div class="input-group"><label>Deadline</label><input type="date" id="proj-deadline" required></div>
            <button class="btn-primary" type="submit" style="width:auto;margin-top:15px;">Submit Proposal</button>
        </form>
    `;

    openModal('New Project Proposal', content);
}

function submitNewProject(form) {
    const newId = MOCK_PROJECTS.length + 1;
    MOCK_PROJECTS.push({
        id: newId,
        name: form.elements['proj-name'].value,
        status: "Pending",
        deadline: form.elements['proj-deadline'].value,
        team: form.elements['proj-team'].value
    });
    closeModal();
    loadDashboard('projects');
    openModal('Success!', `<p>Project Proposal for <strong>"${form.elements['proj-name'].value}"</strong> has been submitted.</p>`);
}

function showReportStatus() {
    document.getElementById('report-status-card').style.display = 'block';
    const btn = document.getElementById('generate-report-btn');
    btn.disabled = true;
    btn.innerText = 'Report Generated';

    setTimeout(() => {
        btn.disabled = false;
        btn.innerText = 'Generate Report';
        document.getElementById('report-status-card').style.display = 'none';
    }, 5000);
}

function showHRContent(type) {
    const titleEl = document.getElementById('hr-content-title');
    const contentEl = document.getElementById('hr-content-area');
    document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));

    let content = '', title = '';

    if (type === 'resource') {
        title = 'Resource Allocation Module (Live View)';
        content = `<p><strong>Recommendation:</strong> Allocate John Clarence (high KPI) to Marketing Campaign.</p>
                   <p><button class="btn-primary" style="width:auto; background:var(--success);" onclick="openModal('Action', 'Resource updated!')">Commit Allocation</button></p>`;
    } else if (type === 'conflicts') {
        title = 'Conflict Resolution Dashboard';
        content = `<p style="color:var(--error);font-weight:bold;">Open Conflict #001: Delay between Charles V. and Johannes T.</p>
                   <p>Review logs and implement solution.</p>`;
    } else if (type === 'training') {
        title = 'Workforce Planning & Training';
        content = `<p><strong>Training Proposal:</strong> Laravel course for Jay-em R. and Rcjie V.</p>`;
    }

    titleEl.innerText = title;
    contentEl.innerHTML = content;
    document.getElementById(`tab-${type}`).classList.add('active');
}

function reviewUserPerformance(userId) {
    const user = MOCK_LEADERBOARD.find(u => u.id === userId);
    if (!user) return;

    const userTasks = MOCK_TASKS.filter(t => t.userId === userId);
    const completed = user.completedTasks;
    const total = userTasks.length;

    const content = `
        <div class="input-group">
            <p><strong>Reviewing:</strong> ${user.name}</p>
            <p><strong>Score:</strong> ${user.score} pts</p>
            <p><strong>Tasks Completed:</strong> ${completed} / ${total}</p>
            <p style="margin-top:15px;"><strong>Manager Notes:</strong></p>
            <textarea style="width:100%;min-height:80px;padding:10px;border:1px solid #ccc;">e.g., Excellent attention to detail. Needs timely communication.</textarea>
        </div>
        <button class="btn-primary" style="width:100%;margin-top:20px;" onclick="closeModal(); openModal('Review Saved', 'Notes for **${user.name}** saved!')">Save Review</button>
    `;
    openModal(`Performance Review: ${user.name}`, content);
}

// ------------------------------------------------------------
//  ANALYTICS HELPERS
// ------------------------------------------------------------
function getAdminMetricsHTML() {
    const completed = MOCK_TASKS.filter(t => t.status === 'complete').length;
    const employees = MOCK_LEADERBOARD.length;
    const projectsDone = MOCK_PROJECTS.filter(p => p.status === 'Complete').length;
    const pending = MOCK_TASKS.filter(t => t.status === 'pending').length;

    return `
        <div class="metrics-grid">
            <div class="metric-box"><h4>Completed Tasks</h4><p class="metric-value">${completed}</p></div>
            <div class="metric-box"><h4>Total Employees</h4><p class="metric-value">${employees}</p></div>
            <div class="metric-box"><h4>Projects Finished</h4><p class="metric-value">${projectsDone}</p></div>
            <div class="metric-box"><h4>Pending Tasks</h4><p class="metric-value">${pending}</p></div>
        </div>
    `;
}

function getLeaderboardChartHTML() {
    const sorted = [...MOCK_LEADERBOARD].sort((a, b) => b.score - a.score);
    const max = sorted[0]?.score || 1;
    let bars = '';
    sorted.forEach(u => {
        const pct = ((u.score / max) * 100).toFixed(0);
        bars += `
            <div class="chart-bar-container">
                <span class="chart-label">${u.name}</span>
                <div class="chart-bar" style="width:${pct}%;">${u.score} pts</div>
            </div>`;
    });
    return `
        <div class="card full-width">
            <h3>Live Leaderboard Visualization</h3>
            <p class="role-hint">Top performers based on KPI scores.</p>
            <div class="chart-container">${bars}</div>
        </div>`;
}

// ------------------------------------------------------------
//  DASHBOARD SECTIONS (Compact)
// ------------------------------------------------------------
function renderProjectsCompact() {
    let rows = '';
    MOCK_PROJECTS.forEach(p => {
        rows += `
            <div class="task-item">
                <div><strong>${p.name}</strong>
                    <div style="font-size:0.85rem;color:#555;margin-top:4px;">Deadline: ${p.deadline}</div>
                </div>
                <div class="task-item-actions">
                    ${getStatusBadge(p.status.toLowerCase().replace(' ', ''))}
                    <button class="btn-task-action" onclick="viewProjectTasks(${p.id})">View</button>
                </div>
            </div>`;
    });
    return `
        <div class="card dashboard-section">
            <div class="section-header">
                <h3>All Projects</h3>
                ${currentUserRole === 'manager' ? '<button class="btn-primary" onclick="startNewProject()">+ New</button>' : ''}
            </div>
            <div class="task-list">${rows}</div>
        </div>`;
}

function renderTasksSection() {
    const isManager = currentUserRole === 'manager';
    const tasks = isManager ? MOCK_TASKS : MOCK_TASKS.filter(t => t.userId === currentUserId);
    let list = '';
    if (!tasks.length) {
        list = '<p style="color:#777;font-style:italic;">No tasks.</p>';
    } else {
        tasks.forEach(t => {
            const action = isManager
                ? `<button class="btn-task-action" onclick="viewTaskDetails(${t.id})">View</button>`
                : (t.status !== 'complete' && t.userId === currentUserId)
                    ? `<button class="btn-task-action btn-complete" onclick="completeTask(${t.id})">Complete</button>`
                    : '';
            list += `
                <div class="task-item">
                    <div><span>${t.title}</span><br>
                        <small style="color:#666;">${MOCK_PROJECTS.find(p => p.id === t.projectId)?.name || '—'}</small>
                    </div>
                    <div class="task-item-actions">
                        ${getStatusBadge(t.status)}${action}
                    </div>
                </div>`;
        });
    }
    return `
        <div class="card dashboard-section">
            <div class="section-header">
                <h3>${isManager ? 'Team Tasks' : 'My Tasks'}</h3>
                ${isManager ? '<button class="btn-primary" onclick="assignNewTask()">+ Assign</button>' : ''}
            </div>
            <div class="task-list">${list}</div>
        </div>`;
}

function renderLeaderboardCard() {
    let rows = '';
    const sorted = [...MOCK_LEADERBOARD].sort((a, b) => b.score - a.score);
    sorted.forEach((u, i) => {
        u.rank = i + 1;
        rows += `<tr class="${u.id === currentUserId ? 'highlight-user' : ''}">
            <td>#${u.rank}</td><td>${u.name}</td><td>${u.score} pts</td></tr>`;
    });
    return `
        <div class="card dashboard-section" id="leaderboard">
            <div class="section-header"><h3>Live Leaderboard</h3></div>
            <table class="compact-table">
                <thead><tr><th>Rank</th><th>Name</th><th>Score</th></tr></thead>
                <tbody>${rows}</tbody>
            </table>
        </div>`;
}

// ------------------------------------------------------------
//  FULL PAGE RENDERERS
// ------------------------------------------------------------
function renderProjectsPage() {
    let rows = '';
    MOCK_PROJECTS.forEach(p => {
        rows += `<tr>
            <td>${p.id}</td><td><strong>${p.name}</strong></td>
            <td>${p.team}</td><td>${p.deadline}</td>
            <td>${getStatusBadge(p.status.toLowerCase().replace(' ', ''))}</td>
            <td><button class="btn-task-action" onclick="viewProjectTasks(${p.id})">View</button></td>
        </tr>`;
    });
    return `
        <div class="page-header">
            <h2>Project Management Portal</h2>
            ${currentUserRole === 'manager' ? '<button class="btn-primary" onclick="startNewProject()">Start New Project</button>' : ''}
        </div>
        <div class="card full-width">
            <h3>Active and Completed Projects</h3>
            <table class="compact-table">
                <thead><tr><th>ID</th><th>Name</th><th>Team</th><th>Deadline</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
        <p class="role-hint">${currentUserRole === 'manager' ? 'Managers can initiate new projects.' : 'Members can view project status.'}</p>`;
}

function renderTasksPage() {
    let rows = '';
    MOCK_TASKS.forEach(t => {
        const p = MOCK_PROJECTS.find(x => x.id === t.projectId);
        rows += `<tr>
            <td>${t.id}</td>
            <td><strong>${t.title}</strong></td>
            <td>${p?.name || '—'}</td>
            <td>${getUserNameById(t.userId)}</td>
            <td>${getStatusBadge(t.status)}</td>
            <td><button class="btn-task-action" onclick="viewTaskDetails(${t.id})">View Details</button></td>
        </tr>`;
    });
    return `
        <div id="tasks-page">
            <div class="page-header">
                <h2>Task Management Portal</h2>
                ${currentUserRole === 'manager' ? '<button class="btn-primary" onclick="assignNewTask()">+ Assign New Task</button>' : ''}
            </div>
            <div class="card full-width">
                <h3>All Tasks</h3>
                <table class="compact-table">
                    <thead><tr><th>ID</th><th>Title</th><th>Project</th><th>Assigned To</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
            <p class="role-hint">
                ${currentUserRole === 'manager' ? 'Managers can view and assign all tasks.' : 'Members see their tasks on the Dashboard.'}
            </p>
        </div>`;
}

function renderPerformancePage() {
    const isManager = currentUserRole === 'manager';
    let rows = '';
    const sorted = [...MOCK_LEADERBOARD].sort((a, b) => b.completedTasks - a.completedTasks);
    sorted.forEach(u => {
        const tasks = MOCK_TASKS.filter(t => t.userId === u.id);
        const total = tasks.length;
        const completed = u.completedTasks;
        const rate = total > 0 ? ((completed / total) * 100).toFixed(0) : 0;
        const avg = tasks.reduce((s, t) => s + t.contribution, 0) / (total || 1);
        rows += `<tr class="${u.id === currentUserId ? 'highlight-user' : ''}">
            <td>#${u.rank}</td><td>${u.name}</td><td>${u.score} pts</td>
            <td>${completed} / ${total}</td><td>${rate}%</td><td>${avg.toFixed(0)}%</td>
            ${isManager ? `<td><button class="btn-task-action" onclick="reviewUserPerformance(${u.id})">Review</button></td>` : ''}
        </tr>`;
    });
    return `
        <div class="page-header">
            <h2>Key Performance Indicators (KPI) Report</h2>
            ${isManager ? '<button class="btn-primary" id="generate-report-btn" onclick="showReportStatus()">Generate Report</button>' : ''}
        </div>
        <div class="card full-width" id="report-status-card" style="display:none; margin-bottom:20px;">
            <p style="color:var(--success);font-weight:bold;margin:0;">Report generated on ${new Date().toLocaleString()}.</p>
        </div>
        <div class="card full-width">
            <h3>Detailed Performance Metrics</h3>
            <table class="compact-table">
                <thead><tr><th>Rank</th><th>Name</th><th>Score</th><th>Completed</th><th>Rate</th><th>Avg. Quality</th>${isManager ? '<th>Action</th>' : ''}</tr></thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
        <p class="role-hint">KPIs drive continuous improvement.</p>`;
}

function renderHRAdminPage() {
    if (currentUserRole !== 'manager') {
        return `<div class="card full-width error-card"><h3>Access Denied</h3><p>Manager role required.</p></div>`;
    }
    return `
        <div class="page-header"><h2>HR & Administrator Portal</h2></div>
        <div class="card full-width"><h3>HR Metrics</h3>
            <ul><li><strong>Staff:</strong> ${MOCK_LEADERBOARD.length}</li>
                <li><strong>Active Projects:</strong> ${MOCK_PROJECTS.filter(p=>p.status==='In Progress').length}</li>
                <li style="color:var(--error);"><strong>Conflicts:</strong> 2 Open</li>
            </ul>
        </div>
        <div class="card full-width" id="hr-module-card">
            <div class="tab-buttons">
                <button class="tab-button" id="tab-resource" onclick="showHRContent('resource')">Resource Allocation</button>
                <button class="tab-button" id="tab-conflicts" onclick="showHRContent('conflicts')">Conflict Resolution</button>
                <button class="tab-button active" id="tab-training" onclick="showHRContent('training')">Training</button>
            </div>
            <h3 id="hr-content-title">Workforce Planning & Training</h3>
            <div id="hr-content-area" style="padding:10px 0;">
                <p><strong>Training Proposal:</strong> Laravel course for Jay-em R. and Rcjie V.</p>
            </div>
        </div>`;
}

function renderAdminAnalyticsPage() {
    if (currentUserRole !== 'manager') {
        return `<div class="card full-width error-card"><h3>Access Denied</h3><p>Manager role required.</p></div>`;
    }
    return `
        <div class="page-header"><h2>System Analytics & KPI Dashboard</h2>
            <button class="btn-primary" onclick="openModal('Download', 'Simulating report download...')" style="width:auto;">Download Report</button>
        </div>
        <div class="card full-width"><h3>Key Metrics</h3>${getAdminMetricsHTML()}</div>
        ${getLeaderboardChartHTML()}`;
}

function renderProfilePage() {
    const user = MOCK_LEADERBOARD.find(u => u.id === currentUserId);
    if (!user) return `<div class="card full-width error-card"><h3>User not found</h3></div>`;
    const tasks = MOCK_TASKS.filter(t => t.userId === currentUserId);
    const completed = tasks.filter(t => t.status === 'complete').length;
    const rate = tasks.length ? ((completed / tasks.length) * 100).toFixed(0) : 0;
    let list = '<ul>';
    tasks.slice(0, 3).forEach(t => list += `<li>${t.title} - ${getStatusBadge(t.status)}</li>`);
    if (tasks.length > 3) list += `<li>... and ${tasks.length - 3} more.</li>`;
    list += '</ul>';
    return `
        <div class="page-header"><h2>My Profile & Settings</h2>
            <button class="btn-primary" onclick="openModal('Change Password', 'Simulating...')">Change Password</button>
        </div>
        <div class="profile-container">
            <div class="card profile-picture-card">
                <img src="https://via.placeholder.com/150?text=${user.name[0]}" class="profile-picture">
                <button class="btn-task-action" onclick="openModal('Upload', 'Simulating...')">Upload Photo</button>
            </div>
            <div class="card profile-card"><h3>Account</h3>
                <p><strong>Name:</strong> ${user.name}</p>
                <p><strong>Role:</strong> ${currentUserRole.charAt(0).toUpperCase() + currentUserRole.slice(1)}</p>
                <p><strong>ID:</strong> EMP-${currentUserId.toString().padStart(3, '0')}</p>
            </div>
            <div class="card profile-card"><h3>Performance</h3>
                <p><strong>Score:</strong> <span class="metric-value">${user.score}</span> pts</p>
                <p><strong>Rank:</strong> #${user.rank}</p>
                <p><strong>Completion:</strong> ${rate}%</p>
            </div>
        </div>
        <div class="card full-width"><h3>Recent Activity</h3>${list}
            <p class="role-hint" style="margin-top:20px;">Transparency for team members.</p>
        </div>`;
}

function renderDashboardPage() {
    return `<section id="dashboard-content" class="dashboard-grid">
        ${renderProjectsCompact()}
        ${renderTasksSection()}
        ${renderLeaderboardCard()}
    </section>`;
}

// ------------------------------------------------------------
//  ROUTING & SIDEBAR
// ------------------------------------------------------------
function getPageContent(page) {
    switch (page) {
        case 'profile': return renderProfilePage();
        case 'projects': return renderProjectsPage();
        case 'tasks': return renderTasksPage();
        case 'performance': return renderPerformancePage();
        case 'hr_admin': return renderHRAdminPage();
        case 'admin_analytics': return renderAdminAnalyticsPage();
        case 'dashboard':
        default: return renderDashboardPage();
    }
}

function getSidebarHTML() {
    const items = [
        { name: 'Dashboard', id: 'dashboard', icon: 'fa-house' },
        { name: 'Profile', id: 'profile', icon: 'fa-user' },
        { name: 'Projects', id: 'projects', icon: 'fa-folder-open' },
        { name: 'Tasks', id: 'tasks', icon: 'fa-list-check' },
        { name: 'Performance', id: 'performance', icon: 'fa-chart-line' },
        { name: 'HR/Admin', id: 'hr_admin', icon: 'fa-cog', managerOnly: true },
        { name: 'Analytics', id: 'admin_analytics', icon: 'fa-chart-bar', managerOnly: true }
    ];
    let links = '';
    items.forEach(i => {
        if (i.managerOnly && currentUserRole !== 'manager') return;
        const active = i.id === currentPage ? 'active' : '';
        links += `<a href="#" class="${active}" onclick="renderPage('${i.id}')">
            <i class="fa-solid ${i.icon}"></i> ${i.name}</a>`;
    });
    return `<aside id="sidebar"><h2>WeLancer</h2><nav>${links}</nav></aside>`;
}

function renderPage(page) {
    currentPage = page;
    loadDashboard(page);
}

function loadDashboard(page = 'dashboard') {
    localStorage.setItem('currentPage', page);
    document.querySelector('.login-container').style.display = 'none';
    document.getElementById('floating-bg').style.display = 'none';

    const root = document.getElementById('app-root');
    const userName = getUserNameById(currentUserId) || currentUserRole.toUpperCase();

    root.innerHTML = `
        ${getSidebarHTML()}
        <main id="main-container">
            <header id="header">
                <h1>${page.charAt(0).toUpperCase() + page.slice(1).replace('_', ' ')}</h1>
                <div>
                    <span style="margin-right:15px;">Welcome, ${userName}!</span>
                    <button class="btn-primary logout-btn" onclick="logout()">Logout</button>
                </div>
            </header>
            <div id="main-page-content" class="page-wrapper">
                ${getPageContent(page)}
            </div>
        </main>
    `;

    root.style.display = 'flex';
    document.body.style.justifyContent = 'flex-start';
    document.body.style.alignItems = 'stretch';
    updateUIVisibility(currentUserRole);
}

function updateUIVisibility(role) {
    const isManager = role === 'manager';
    document.querySelectorAll('.manager-only').forEach(el => el.style.display = isManager ? 'block' : 'none');
    document.querySelectorAll('.member-only').forEach(el => el.style.display = !isManager ? 'block' : 'none');
}

// ------------------------------------------------------------
//  LOGIN / LOGOUT
// ------------------------------------------------------------
function checkLoginStateOnLoad() {
    const role = localStorage.getItem('userRole');
    const id = localStorage.getItem('userId');
    const page = localStorage.getItem('currentPage');

    if (role && id) {
        currentUserRole = role;
        currentUserId = parseInt(id);
        currentPage = page || 'dashboard';
        loadDashboard(currentPage);
    } else {
        document.getElementById('app-root').style.display = 'none';
        document.querySelector('.login-container').style.display = 'flex';
        document.body.style.justifyContent = 'center';
        document.body.style.alignItems = 'center';
        document.getElementById('floating-bg').style.display = 'block';
    }
}

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.toLowerCase();
    const password = document.getElementById('password').value;
    const msg = document.getElementById('login-message');
    msg.style.display = 'none';

    const user = MOCK_LEADERBOARD.find(u => u.username === username && u.password === password);
    if (user) {
        currentUserRole = user.role;
        currentUserId = user.id;
        localStorage.setItem('userRole', currentUserRole);
        localStorage.setItem('userId', currentUserId);
        loadDashboard();
    } else {
        msg.textContent = 'Invalid credentials. Try "manager" or "member".';
        msg.style.display = 'block';
    }
}

function logout() {
    localStorage.clear();
    currentUserRole = '';
    currentUserId = 0;
    currentPage = 'dashboard';
    window.location.reload();
}

// ------------------------------------------------------------
//  DOM READY
// ------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    // Inject modal
    document.body.insertAdjacentHTML('beforeend', `
        <div id="prototype-modal" onclick="closeModal()">
            <div id="modal-box" onclick="event.stopPropagation()">
                <h3 id="modal-title">Modal Title</h3>
                <div id="modal-content"></div>
                <button class="btn-primary" onclick="closeModal()">Close</button>
            </div>
        </div>
    `);

    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    checkLoginStateOnLoad();
});