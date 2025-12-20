const API_URL = 'http://localhost:3000/api';
let token = localStorage.getItem('token');
let user = JSON.parse(localStorage.getItem('user'));

// Chart instances (to destroy and recreate)
let charts = {};

// Check authentication
if (!token || user.role !== 'admin') {
    window.location.href = 'index.html';
}

// Set user info
document.getElementById('userInfo').textContent = `Welcome, ${user.username}`;

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.clear();
    window.location.href = 'index.html';
});

// Navigation
document.querySelectorAll('.nav-menu a[data-section]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = e.target.getAttribute('data-section');
        
        // Update active nav
        document.querySelectorAll('.nav-menu a').forEach(a => a.classList.remove('active'));
        e.target.classList.add('active');
        
        // Show section
        document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
        document.getElementById(section).classList.add('active');
        
        // Load section data
        loadSectionData(section);
    });
});

// Chart rendering functions
function renderPaymentStatusChart(invoices) {
    const pending = invoices.filter(i => i.status === 'pending').length;
    const paid = invoices.filter(i => i.status === 'paid').length;
    const overdue = invoices.filter(i => i.status === 'overdue').length;
    
    const ctx = document.getElementById('paymentStatusChart');
    if (!ctx) return;
    
    if (charts.paymentStatus) {
        charts.paymentStatus.destroy();
    }
    
    charts.paymentStatus = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Pending', 'Paid', 'Overdue'],
            datasets: [{
                data: [pending, paid, overdue],
                backgroundColor: ['#ffc107', '#28a745', '#dc3545'],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function renderMaintenancePriorityChart(maintenance) {
    const high = maintenance.filter(m => m.priority === 'high').length;
    const medium = maintenance.filter(m => m.priority === 'medium').length;
    const low = maintenance.filter(m => m.priority === 'low').length;
    
    const ctx = document.getElementById('maintenancePriorityChart');
    if (!ctx) return;
    
    if (charts.maintenancePriority) {
        charts.maintenancePriority.destroy();
    }
    
    charts.maintenancePriority = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['High', 'Medium', 'Low'],
            datasets: [{
                data: [high, medium, low],
                backgroundColor: ['#dc3545', '#ffc107', '#28a745'],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function renderRevenueChart(invoices) {
    // Get last 6 months data
    const months = [];
    const revenues = [];
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthYear = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        months.push(monthYear);
        
        const monthInvoices = invoices.filter(inv => {
            if (!inv.paid_date) return false;
            const invDate = new Date(inv.paid_date);
            return invDate.getMonth() === date.getMonth() && invDate.getFullYear() === date.getFullYear() && inv.status === 'paid';
        });
        
        const revenue = monthInvoices.reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
        revenues.push(revenue);
    }
    
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;
    
    if (charts.revenue) {
        charts.revenue.destroy();
    }
    
    charts.revenue = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Revenue',
                data: revenues,
                borderColor: '#007bff',
                backgroundColor: 'rgba(0, 123, 255, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#007bff',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toFixed(0);
                        }
                    }
                }
            }
        }
    });
}

function renderMaintenanceStatusChart(maintenance) {
    const open = maintenance.filter(m => m.status === 'open').length;
    const closed = maintenance.filter(m => m.status === 'closed').length;
    
    const ctx = document.getElementById('maintenanceStatusChart');
    if (!ctx) return;
    
    if (charts.maintenanceStatus) {
        charts.maintenanceStatus.destroy();
    }
    
    charts.maintenanceStatus = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Open', 'Closed'],
            datasets: [{
                label: 'Maintenance Requests',
                data: [open, closed],
                backgroundColor: ['#dc3545', '#28a745'],
                borderColor: ['#c82333', '#20c997'],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            indexAxis: 'y',
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// Load dashboard stats
async function loadDashboardStats() {
    try {
        const [residents, invoices, maintenance] = await Promise.all([
            fetch(`${API_URL}/residents`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }).then(r => r.json()),
            fetch(`${API_URL}/invoices`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }).then(r => r.json()),
            fetch(`${API_URL}/maintenance`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }).then(r => r.json())
        ]);
        
        // Residents stats
        document.getElementById('totalResidents').textContent = residents.length;
        document.getElementById('unitsOccupied').textContent = `${residents.length} units occupied`;
        
        // Payments stats
        const pending = invoices.filter(inv => inv.status === 'pending');
        const pendingAmount = pending.reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
        document.getElementById('pendingPayments').textContent = pending.length;
        document.getElementById('pendingAmount').textContent = `$${pendingAmount.toFixed(2)} due`;
        
        // Maintenance stats
        const open = maintenance.filter(m => m.status === 'open');
        const highPriority = open.filter(m => m.priority === 'high').length;
        document.getElementById('openMaintenance').textContent = open.length;
        document.getElementById('highPriority').textContent = `${highPriority} high priority`;
        
        // Revenue stats
        const paidThisMonth = invoices
            .filter(inv => inv.status === 'paid' && isCurrentMonth(inv.paid_date))
            .reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
        const totalDue = invoices.reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
        const collectionRate = totalDue > 0 ? ((invoices.filter(i => i.status === 'paid').length / invoices.length) * 100).toFixed(0) : 0;
        document.getElementById('monthlyRevenue').textContent = `$${paidThisMonth.toFixed(2)}`;
        document.getElementById('collectionRate').textContent = `${collectionRate}% collected`;
        
        // Load charts
        renderPaymentStatusChart(invoices);
        renderMaintenancePriorityChart(maintenance);
        renderRevenueChart(invoices);
        renderMaintenanceStatusChart(maintenance);
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

function isCurrentMonth(dateString) {
    if (!dateString) return false;
    const date = new Date(dateString);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}

// Load section data
async function loadSectionData(section) {
    switch (section) {
        case 'overview':
            loadDashboardStats();
            break;
        case 'residents':
            loadResidents();
            break;
        case 'billing':
            loadInvoices();
            break;
        case 'maintenance':
            loadMaintenance();
            break;
        case 'visitors':
            loadVisitors();
            break;
        case 'reports':
            // Reports loaded on button click
            break;
        case 'settings':
            loadUserProfile();
            break;
    }
}

// Load residents
let allResidents = [];

async function loadResidents() {
    try {
        const response = await fetch(`${API_URL}/residents`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        allResidents = await response.json();
        renderResidents(allResidents);
    } catch (error) {
        console.error('Error loading residents:', error);
    }
}

function renderResidents(residents) {
    const tbody = document.querySelector('#residentsTable tbody');
    if (!tbody) {
        console.error('Residents table tbody not found');
        return;
    }
    
    if (!residents || residents.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;">No residents found</td></tr>';
        return;
    }
    
    tbody.innerHTML = residents.map(r => `
        <tr>
            <td>${r.id}</td>
            <td>${r.name}</td>
            <td>${r.unit}</td>
            <td>${r.email}</td>
            <td>${r.phone}</td>
            <td>
                <button class="btn btn-secondary" onclick="editResident(${r.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteResident(${r.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Load invoices
async function loadInvoices() {
    try {
        const response = await fetch(`${API_URL}/invoices`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const invoices = await response.json();
        
        const tbody = document.querySelector('#invoicesTable tbody');
        if (!tbody) {
            console.error('Invoices table tbody not found');
            return;
        }
        
        if (!invoices || invoices.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;">No invoices found</td></tr>';
            return;
        }
        
        tbody.innerHTML = invoices.map(inv => `
            <tr>
                <td>${inv.id}</td>
                <td>${inv.resident_name}</td>
                <td>$${parseFloat(inv.amount).toFixed(2)}</td>
                <td>${new Date(inv.due_date).toLocaleDateString()}</td>
                <td><span class="status-badge status-${inv.status}">${inv.status}</span></td>
                <td>
                    <button class="btn btn-secondary" onclick="updateInvoiceStatus(${inv.id}, '${inv.status}')">Update</button>
                    <button class="btn btn-danger" onclick="deleteInvoice(${inv.id})">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading invoices:', error);
    }
}

// Load maintenance
async function loadMaintenance() {
    try {
        const response = await fetch(`${API_URL}/maintenance`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const requests = await response.json();
        
        const tbody = document.querySelector('#maintenanceTable tbody');
        if (!tbody) {
            console.error('Maintenance table tbody not found');
            return;
        }
        
        if (!requests || requests.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;">No maintenance requests found</td></tr>';
            return;
        }
        
        tbody.innerHTML = requests.map(req => `
            <tr>
                <td>${req.id}</td>
                <td>${req.resident_name}</td>
                <td>${req.issue}</td>
                <td>${req.priority}</td>
                <td><span class="status-badge status-${req.status}">${req.status}</span></td>
                <td>
                    ${req.status === 'open' ? 
                        `<button class="btn btn-success" onclick="closeMaintenance(${req.id})">Close</button>` : 
                        'Closed'}
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading maintenance:', error);
    }
}

// Close maintenance request
function closeMaintenance(id) {
    pendingDeleteId = id;
    pendingDeleteType = 'maintenance';
    document.getElementById('confirmMessage').textContent = 'Are you sure you want to close this maintenance request?';
    confirmModal.classList.add('show');
}

// Modal handling
const residentModal = document.getElementById('residentModal');
const modalClose = residentModal.querySelector('.close');
let editingResidentId = null;

// Input sanitization utility
function sanitizeInput(input) {
    return input
        .trim()
        .replace(/[<>]/g, '')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
}

function sanitizeFormData(data) {
    const sanitized = {};
    Object.keys(data).forEach(key => {
        sanitized[key] = sanitizeInput(data[key]);
    });
    return sanitized;
}

// Form validation functions
function validateResidentForm(data) {
    const errors = {};
    
    if (!data.name || data.name.trim().length < 3) {
        errors.name = 'Name must be at least 3 characters';
    }
    
    if (!data.unit || data.unit.trim().length < 2) {
        errors.unit = 'Unit number must be at least 2 characters';
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email || !emailRegex.test(data.email)) {
        errors.email = 'Please enter a valid email address';
    }
    
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    if (!data.phone || data.phone.length < 10 || !phoneRegex.test(data.phone)) {
        errors.phone = 'Please enter a valid phone number (10+ digits)';
    }
    
    return errors;
}

function displayErrors(errors) {
    Object.keys(errors).forEach(field => {
        const errorEl = document.querySelector(`[data-field="${field}"]`);
        if (errorEl) {
            errorEl.textContent = errors[field];
        }
    });
}

document.getElementById('addResidentBtn').addEventListener('click', () => {
    editingResidentId = null;
    document.getElementById('modalTitle').textContent = 'Add Resident';
    document.getElementById('residentForm').reset();
    document.querySelectorAll('.error-text').forEach(el => el.textContent = '');
    residentModal.classList.add('show');
});

modalClose.addEventListener('click', () => {
    residentModal.classList.remove('show');
});

// Edit resident
async function editResident(id) {
    try {
        const response = await fetch(`${API_URL}/residents/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const resident = await response.json();
        
        editingResidentId = id;
        document.getElementById('modalTitle').textContent = 'Edit Resident';
        document.querySelector('input[name="name"]').value = resident.name;
        document.querySelector('input[name="unit"]').value = resident.unit;
        document.querySelector('input[name="email"]').value = resident.email;
        document.querySelector('input[name="phone"]').value = resident.phone;
        
        residentModal.classList.add('show');
    } catch (error) {
        console.error('Error loading resident:', error);
        alert('Failed to load resident data');
    }
}

document.getElementById('residentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Clear previous errors
    document.querySelectorAll('.error-text').forEach(el => el.textContent = '');
    
    const formData = new FormData(e.target);
    let data = Object.fromEntries(formData);
    
    // Validate form data
    const errors = validateResidentForm(data);
    if (Object.keys(errors).length > 0) {
        displayErrors(errors);
        return;
    }
    
    // Sanitize data
    data = sanitizeFormData(data);
    
    try {
        const url = editingResidentId ? `${API_URL}/residents/${editingResidentId}` : `${API_URL}/residents`;
        const method = editingResidentId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            const message = editingResidentId ? 'Resident updated successfully' : 'Resident added successfully';
            alert(message);
            residentModal.classList.remove('show');
            editingResidentId = null;
            loadResidents();
        }
    } catch (error) {
        console.error('Error saving resident:', error);
        alert('Failed to save resident');
    }
});

// Maintenance modal handling
const maintenanceModal = document.getElementById('maintenanceModal');
const maintenanceClose = document.getElementById('maintenanceClose');
const maintenanceForm = document.getElementById('maintenanceForm');
const addMaintenanceBtn = document.getElementById('addMaintenanceBtn');

addMaintenanceBtn.addEventListener('click', async () => {
    // Populate resident dropdown
    try {
        const response = await fetch(`${API_URL}/residents`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const residents = await response.json();
        
        const select = maintenanceForm.querySelector('select[name="residentId"]');
        select.innerHTML = '<option value="">Select Resident</option>';
        residents.forEach(r => {
            select.innerHTML += `<option value="${r.id}">${r.name} (${r.unit})</option>`;
        });
    } catch (error) {
        console.error('Error loading residents:', error);
    }
    
    maintenanceModal.classList.add('show');
});

maintenanceClose.addEventListener('click', () => {
    maintenanceModal.classList.remove('show');
});

maintenanceForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    if (!data.residentId) {
        alert('Please select a resident');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/maintenance`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                residentId: parseInt(data.residentId),
                issue: data.issue,
                priority: data.priority
            })
        });
        
        if (response.ok) {
            alert('Maintenance request created successfully');
            maintenanceModal.classList.remove('show');
            maintenanceForm.reset();
            loadMaintenance();
        } else {
            alert('Failed to create maintenance request');
        }
    } catch (error) {
        console.error('Error creating maintenance request:', error);
        alert('Failed to create maintenance request');
    }
});

// Delete resident and invoice modal handling
let pendingDeleteId = null;
let pendingDeleteType = null; // 'resident' or 'invoice'
const confirmModal = document.getElementById('confirmModal');
const confirmYesBtn = document.getElementById('confirmYesBtn');
const confirmNoBtn = document.getElementById('confirmNoBtn');

function deleteResident(id) {
    pendingDeleteId = id;
    pendingDeleteType = 'resident';
    document.getElementById('confirmMessage').textContent = 'Are you sure you want to delete this resident?';
    confirmModal.classList.add('show');
}

function deleteInvoice(id) {
    pendingDeleteId = id;
    pendingDeleteType = 'invoice';
    document.getElementById('confirmMessage').textContent = 'Are you sure you want to delete this invoice?';
    confirmModal.classList.add('show');
}

confirmYesBtn.addEventListener('click', async () => {
    if (pendingDeleteId === null || pendingDeleteType === null) return;
    
    try {
        if (pendingDeleteType === 'resident') {
            const response = await fetch(`${API_URL}/residents/${pendingDeleteId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                alert('Resident deleted successfully');
                confirmModal.classList.remove('show');
                pendingDeleteId = null;
                pendingDeleteType = null;
                loadResidents();
            } else {
                alert('Failed to delete resident');
            }
        } else if (pendingDeleteType === 'invoice') {
            const response = await fetch(`${API_URL}/invoices/${pendingDeleteId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                alert('Invoice deleted successfully');
                confirmModal.classList.remove('show');
                pendingDeleteId = null;
                pendingDeleteType = null;
                loadInvoices();
            } else {
                alert('Failed to delete invoice');
            }
        } else if (pendingDeleteType === 'maintenance') {
            const response = await fetch(`${API_URL}/maintenance/${pendingDeleteId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: 'closed' })
            });
            
            if (response.ok) {
                alert('Maintenance request closed successfully');
                confirmModal.classList.remove('show');
                pendingDeleteId = null;
                pendingDeleteType = null;
                loadMaintenance();
            } else {
                alert('Failed to close maintenance request');
            }
        }
    } catch (error) {
        console.error('Error processing action:', error);
        alert('Failed to process action');
    }
});

confirmNoBtn.addEventListener('click', () => {
    confirmModal.classList.remove('show');
    pendingDeleteId = null;
    pendingDeleteType = null;
});

// Invoice management functions
async function updateInvoiceStatus(id, currentStatus) {
    const newStatus = currentStatus === 'pending' ? 'paid' : 'pending';
    
    try {
        const response = await fetch(`${API_URL}/invoices/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });
        
        if (response.ok) {
            alert(`Invoice status updated to ${newStatus}`);
            loadInvoices();
        }
    } catch (error) {
        console.error('Error updating invoice:', error);
        alert('Failed to update invoice');
    }
}

function deleteInvoice(id) {
    pendingDeleteId = id;
    pendingDeleteType = 'invoice';
    document.getElementById('confirmMessage').textContent = 'Are you sure you want to delete this invoice?';
    confirmModal.classList.add('show');
}

// Report functionality
document.getElementById('paymentReportBtn').addEventListener('click', async () => {
    try {
        const response = await fetch(`${API_URL}/reports/payments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const report = await response.json();
        
        const content = document.getElementById('reportContent');
        content.innerHTML = `
            <div class="report-section">
                <h3>Payment Report</h3>
                <div class="report-stats">
                    <div class="report-stat">
                        <label>Total Payments</label>
                        <p class="stat-value">${report.totalPayments}</p>
                    </div>
                    <div class="report-stat">
                        <label>Total Amount</label>
                        <p class="stat-value">$${parseFloat(report.totalAmount).toFixed(2)}</p>
                    </div>
                    <div class="report-stat">
                        <label>This Month</label>
                        <p class="stat-value">$${parseFloat(report.thisMonth).toFixed(2)}</p>
                    </div>
                </div>
                
                <h4 style="margin-top: 30px; margin-bottom: 15px;">Payment Details</h4>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Invoice ID</th>
                                <th>Amount</th>
                                <th>Payment Method</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${report.payments.map(p => `
                                <tr>
                                    <td>${p.invoice_id}</td>
                                    <td>$${parseFloat(p.amount).toFixed(2)}</td>
                                    <td>${p.payment_method}</td>
                                    <td>${new Date(p.payment_date).toLocaleDateString()}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading payment report:', error);
        document.getElementById('reportContent').innerHTML = '<p style="color: red;">Error loading report</p>';
    }
});

document.getElementById('maintenanceReportBtn').addEventListener('click', async () => {
    try {
        const response = await fetch(`${API_URL}/reports/maintenance`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const report = await response.json();
        
        const content = document.getElementById('reportContent');
        content.innerHTML = `
            <div class="report-section">
                <h3>Maintenance Report</h3>
                <div class="report-stats">
                    <div class="report-stat">
                        <label>Total Requests</label>
                        <p class="stat-value">${report.totalRequests}</p>
                    </div>
                    <div class="report-stat">
                        <label>Open</label>
                        <p class="stat-value" style="color: #dc3545;">${report.openRequests}</p>
                    </div>
                    <div class="report-stat">
                        <label>Closed</label>
                        <p class="stat-value" style="color: #28a745;">${report.closedRequests}</p>
                    </div>
                </div>
                
                <h4 style="margin-top: 30px; margin-bottom: 15px;">By Priority</h4>
                <div class="priority-breakdown">
                    <div class="priority-item">
                        <span class="priority-label priority-high">High</span>
                        <span class="priority-count">${report.byPriority.high}</span>
                    </div>
                    <div class="priority-item">
                        <span class="priority-label priority-medium">Medium</span>
                        <span class="priority-count">${report.byPriority.medium}</span>
                    </div>
                    <div class="priority-item">
                        <span class="priority-label priority-low">Low</span>
                        <span class="priority-count">${report.byPriority.low}</span>
                    </div>
                </div>
                
                <h4 style="margin-top: 30px; margin-bottom: 15px;">All Requests</h4>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Request #</th>
                                <th>Resident</th>
                                <th>Issue</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${report.requests.map(r => `
                                <tr>
                                    <td>${r.id}</td>
                                    <td>${r.resident_name}</td>
                                    <td>${r.issue}</td>
                                    <td><span class="priority-badge priority-${r.priority}">${r.priority}</span></td>
                                    <td><span class="status-badge status-${r.status}">${r.status}</span></td>
                                    <td>${new Date(r.created_at).toLocaleDateString()}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading maintenance report:', error);
        document.getElementById('reportContent').innerHTML = '<p style="color: red;">Error loading report</p>';
    }
});

// Load initial data
loadDashboardStats();

// Bulk Invoice Modal
const bulkInvoiceModal = document.getElementById('bulkInvoiceModal');
const bulkInvoiceClose = document.getElementById('bulkInvoiceClose');
const bulkInvoiceBtn = document.getElementById('bulkInvoiceBtn');
const bulkInvoiceForm = document.getElementById('bulkInvoiceForm');

if (bulkInvoiceBtn) {
    bulkInvoiceBtn.addEventListener('click', async () => {
        // Load residents for checkboxes
        try {
            const response = await fetch(`${API_URL}/residents`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const residents = await response.json();
            
            const checkboxesContainer = document.getElementById('residentCheckboxes');
            checkboxesContainer.innerHTML = residents.map(r => `
                <label style="display: block; padding: 8px; cursor: pointer;">
                    <input type="checkbox" name="resident" value="${r.id}" data-name="${r.name}">
                    ${r.name} (Unit ${r.unit})
                </label>
            `).join('');
            
            bulkInvoiceModal.classList.add('show');
        } catch (error) {
            console.error('Error loading residents:', error);
            alert('Failed to load residents');
        }
    });
}

if (bulkInvoiceClose) {
    bulkInvoiceClose.addEventListener('click', () => {
        bulkInvoiceModal.classList.remove('show');
    });
}

if (bulkInvoiceForm) {
    bulkInvoiceForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Get selected residents
        const selectedCheckboxes = document.querySelectorAll('#residentCheckboxes input[type="checkbox"]:checked');
        if (selectedCheckboxes.length === 0) {
            alert('Please select at least one resident');
            return;
        }
        
        const residentIds = Array.from(selectedCheckboxes).map(cb => parseInt(cb.value));
        const formData = new FormData(e.target);
        
        const data = {
            residentIds: residentIds,
            amount: parseFloat(formData.get('amount')),
            dueDate: formData.get('dueDate'),
            description: formData.get('description')
        };
        
        try {
            const response = await fetch(`${API_URL}/invoices/bulk/create`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (response.ok) {
                alert(`Success! ${result.successCount} invoices created.`);
                bulkInvoiceForm.reset();
                bulkInvoiceModal.classList.remove('show');
                loadInvoices(); // Refresh the invoices table
            } else {
                alert('Error: ' + result.message);
            }
        } catch (error) {
            console.error('Error creating bulk invoices:', error);
            alert('Failed to create bulk invoices');
        }
    });
}

// Recurring Invoices Modal
const recurringModal = document.getElementById('recurringModal');
const recurringClose = document.getElementById('recurringClose');
const recurringBtn = document.getElementById('recurringBtn');
const createRecurringModal = document.getElementById('createRecurringModal');
const createRecurringClose = document.getElementById('createRecurringClose');
const createRecurringBtn = document.getElementById('createRecurringBtn');
const generateRecurringBtn = document.getElementById('generateRecurringBtn');
const recurringForm = document.getElementById('recurringForm');

if (recurringBtn) {
    recurringBtn.addEventListener('click', async () => {
        await loadRecurringInvoices();
        recurringModal.classList.add('show');
    });
}

if (recurringClose) {
    recurringClose.addEventListener('click', () => {
        recurringModal.classList.remove('show');
    });
}

if (createRecurringClose) {
    createRecurringClose.addEventListener('click', () => {
        createRecurringModal.classList.remove('show');
    });
}

if (createRecurringBtn) {
    createRecurringBtn.addEventListener('click', async () => {
        // Load residents for dropdown
        try {
            const response = await fetch(`${API_URL}/residents`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const residents = await response.json();
            
            const select = document.querySelector('#recurringForm select[name="residentId"]');
            select.innerHTML = '<option value="">Select Resident</option>' +
                residents.map(r => `<option value="${r.id}">${r.name} (Unit ${r.unit})</option>`).join('');
            
            // Set today's date as default start date
            document.querySelector('#recurringForm input[name="startDate"]').valueAsDate = new Date();
            
            createRecurringModal.classList.add('show');
        } catch (error) {
            console.error('Error loading residents:', error);
            alert('Failed to load residents');
        }
    });
}

if (generateRecurringBtn) {
    generateRecurringBtn.addEventListener('click', async () => {
        try {
            const response = await fetch(`${API_URL}/recurring/generate/now`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            const result = await response.json();
            alert(`Success! ${result.generatedCount} invoices generated.`);
            loadInvoices();
            await loadRecurringInvoices();
        } catch (error) {
            console.error('Error generating invoices:', error);
            alert('Failed to generate invoices');
        }
    });
}

async function loadRecurringInvoices() {
    try {
        const response = await fetch(`${API_URL}/recurring`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const recurring = await response.json();
        
        const list = document.getElementById('recurringList');
        if (!recurring || recurring.length === 0) {
            list.innerHTML = '<p style="text-align: center; padding: 20px;">No recurring invoices configured</p>';
            return;
        }
        
        list.innerHTML = recurring.map(r => `
            <div style="border: 1px solid #ddd; padding: 15px; margin-bottom: 10px; border-radius: 4px; background-color: ${r.is_active ? '#fff' : '#f5f5f5'};">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div>
                        <h4 style="margin: 0 0 10px 0;">${r.resident_name}</h4>
                        <p style="margin: 5px 0;"><strong>Amount:</strong> $${parseFloat(r.amount).toFixed(2)}</p>
                        <p style="margin: 5px 0;"><strong>Frequency:</strong> ${r.frequency}</p>
                        <p style="margin: 5px 0;"><strong>Next Due:</strong> ${r.next_due_date ? new Date(r.next_due_date).toLocaleDateString() : 'Not set'}</p>
                        <p style="margin: 5px 0;"><strong>Status:</strong> <span style="color: ${r.is_active ? '#28a745' : '#dc3545'};">${r.is_active ? 'Active' : 'Inactive'}</span></p>
                    </div>
                    <div>
                        <button class="btn btn-danger btn-sm" onclick="deactivateRecurring(${r.id})" style="margin-bottom: 5px;">Deactivate</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading recurring invoices:', error);
        document.getElementById('recurringList').innerHTML = '<p style="color: red;">Error loading recurring invoices</p>';
    }
}

async function deactivateRecurring(id) {
    if (confirm('Are you sure you want to deactivate this recurring invoice template?')) {
        try {
            const response = await fetch(`${API_URL}/recurring/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                await loadRecurringInvoices();
            } else {
                alert('Failed to deactivate');
            }
        } catch (error) {
            console.error('Error deactivating:', error);
            alert('Error deactivating recurring invoice');
        }
    }
}

if (recurringForm) {
    recurringForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const data = {
            residentId: parseInt(formData.get('residentId')),
            amount: parseFloat(formData.get('amount')),
            description: formData.get('description'),
            frequency: formData.get('frequency'),
            startDate: formData.get('startDate'),
            endDate: formData.get('endDate') || null,
            dueDay: parseInt(formData.get('dueDay'))
        };
        
        try {
            const response = await fetch(`${API_URL}/recurring`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (response.ok) {
                alert('Recurring invoice template created successfully!');
                recurringForm.reset();
                createRecurringModal.classList.remove('show');
                await loadRecurringInvoices();
            } else {
                alert('Error: ' + result.message);
            }
        } catch (error) {
            console.error('Error creating recurring invoice:', error);
            alert('Failed to create recurring invoice template');
        }
    });
}

// User Profile & Settings
async function loadUserProfile() {
    try {
        const response = await fetch(`${API_URL}/user/profile`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const profile = await response.json();
        
        document.getElementById('profileUsername').textContent = profile.username;
        document.getElementById('profileRole').textContent = profile.role.charAt(0).toUpperCase() + profile.role.slice(1);
        document.getElementById('profileCreated').textContent = new Date(profile.created_at).toLocaleDateString();
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

const changePasswordForm = document.getElementById('changePasswordForm');
if (changePasswordForm) {
    changePasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Clear previous errors
        document.querySelectorAll('[data-field]').forEach(el => el.textContent = '');
        
        const formData = new FormData(e.target);
        const data = {
            currentPassword: formData.get('currentPassword'),
            newPassword: formData.get('newPassword'),
            confirmPassword: formData.get('confirmPassword')
        };
        
        try {
            const response = await fetch(`${API_URL}/user/change-password`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (response.ok) {
                alert('Password changed successfully! Please login again.');
                localStorage.clear();
                window.location.href = 'index.html';
            } else {
                // Display error on the form
                if (result.message.includes('current password')) {
                    document.querySelector('[data-field="currentPassword"]').textContent = result.message;
                } else if (result.message.includes('not match')) {
                    document.querySelector('[data-field="confirmPassword"]').textContent = result.message;
                } else if (result.message.includes('least 6')) {
                    document.querySelector('[data-field="newPassword"]').textContent = result.message;
                } else {
                    alert('Error: ' + result.message);
                }
            }
        } catch (error) {
            console.error('Error changing password:', error);
            alert('Failed to change password');
        }
    });
}

// Search functionality
const residentSearch = document.getElementById('residentSearch');
if (residentSearch) {
    residentSearch.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = allResidents.filter(r => 
            r.name.toLowerCase().includes(searchTerm) || 
            r.unit.toLowerCase().includes(searchTerm)
        );
        renderResidents(filtered);
    });
}

// ========================================
// VISITOR MANAGEMENT FUNCTIONALITY
// ========================================

let allVisitors = [];
let currentVisitorId = null;

// Load visitors data
async function loadVisitors() {
    try {
        const response = await fetch(`${API_URL}/visitors`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        allVisitors = await response.json();
        
        renderVisitors(allVisitors);
        updateVisitorStats();
    } catch (error) {
        console.error('Error loading visitors:', error);
    }
}

// Update visitor statistics
function updateVisitorStats() {
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format
    
    const todayVisitors = allVisitors.filter(v => v.visit_date === today);
    const pendingApprovals = allVisitors.filter(v => v.status === 'pending');
    const visitorsInside = allVisitors.filter(v => v.status === 'checked_in');
    const monthlyVisitors = allVisitors.filter(v => v.visit_date.startsWith(thisMonth));
    
    document.getElementById('todayVisitors').textContent = todayVisitors.length;
    document.getElementById('pendingApprovals').textContent = pendingApprovals.length;
    document.getElementById('visitorsInside').textContent = visitorsInside.length;
    document.getElementById('monthlyVisitors').textContent = monthlyVisitors.length;
}

// Render visitors table
function renderVisitors(visitors) {
    const tbody = document.querySelector('#visitorsTable tbody');
    if (!tbody) return;
    
    if (!visitors || visitors.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:20px;">No visitor passes found</td></tr>';
        return;
    }
    
    tbody.innerHTML = visitors.map(v => {
        const statusClass = getVisitorStatusClass(v.status);
        const statusText = v.status.charAt(0).toUpperCase() + v.status.slice(1).replace('_', ' ');
        const canApprove = v.status === 'pending';
        const canCheckIn = v.status === 'approved';
        const canCheckOut = v.status === 'checked_in';
        
        return `
            <tr>
                <td>${v.id}</td>
                <td>${v.visitor_name}</td>
                <td>${v.resident_name}</td>
                <td>${v.unit}</td>
                <td>${v.visit_purpose}</td>
                <td>${new Date(v.visit_date).toLocaleDateString()} ${v.visit_time}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>
                    <button class="btn btn-secondary btn-sm" onclick="viewVisitorDetails(${v.id})">View</button>
                    ${canApprove ? `<button class="btn btn-success btn-sm" onclick="approveVisitor(${v.id})">Approve</button>` : ''}
                    ${canApprove ? `<button class="btn btn-danger btn-sm" onclick="rejectVisitor(${v.id})">Reject</button>` : ''}
                    ${canCheckIn ? `<button class="btn btn-primary btn-sm" onclick="checkInVisitor(${v.id})">Check In</button>` : ''}
                    ${canCheckOut ? `<button class="btn btn-warning btn-sm" onclick="checkOutVisitor(${v.id})">Check Out</button>` : ''}
                    <button class="btn btn-info btn-sm" onclick="viewVisitorLogs(${v.id})">Logs</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Get CSS class for visitor status
function getVisitorStatusClass(status) {
    const statusClasses = {
        'pending': 'status-pending',
        'approved': 'status-approved',
        'checked_in': 'status-checked-in',
        'checked_out': 'status-checked-out',
        'rejected': 'status-rejected',
        'expired': 'status-expired'
    };
    return statusClasses[status] || 'status-unknown';
}

// View visitor details
async function viewVisitorDetails(id) {
    try {
        const response = await fetch(`${API_URL}/visitors/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const visitor = await response.json();
        
        currentVisitorId = id;
        
        const detailsContent = document.getElementById('visitorDetailsContent');
        detailsContent.innerHTML = `
            <div class="visitor-details-grid">
                <div class="detail-group">
                    <h4>Visitor Information</h4>
                    <p><strong>Name:</strong> ${visitor.visitor_name}</p>
                    <p><strong>Phone:</strong> ${visitor.visitor_phone || 'Not provided'}</p>
                    <p><strong>ID Type:</strong> ${visitor.visitor_id_type.toUpperCase()}</p>
                    <p><strong>ID Number:</strong> ${visitor.visitor_id_number}</p>
                </div>
                
                <div class="detail-group">
                    <h4>Visit Details</h4>
                    <p><strong>Purpose:</strong> ${visitor.visit_purpose}</p>
                    <p><strong>Date:</strong> ${new Date(visitor.visit_date).toLocaleDateString()}</p>
                    <p><strong>Time:</strong> ${visitor.visit_time}</p>
                    <p><strong>Expected Duration:</strong> ${visitor.expected_duration} minutes</p>
                </div>
                
                <div class="detail-group">
                    <h4>Resident Information</h4>
                    <p><strong>Name:</strong> ${visitor.resident_name}</p>
                    <p><strong>Unit:</strong> ${visitor.unit}</p>
                    <p><strong>Email:</strong> ${visitor.resident_email}</p>
                </div>
                
                <div class="detail-group">
                    <h4>Status Information</h4>
                    <p><strong>Current Status:</strong> <span class="status-badge ${getVisitorStatusClass(visitor.status)}">${visitor.status.replace('_', ' ').toUpperCase()}</span></p>
                    <p><strong>Created:</strong> ${new Date(visitor.created_at).toLocaleDateString()}</p>
                    <p><strong>Updated:</strong> ${new Date(visitor.updated_at).toLocaleDateString()}</p>
                    ${visitor.approved_by ? `<p><strong>Approved By:</strong> ${visitor.approved_by_name}</p>` : ''}
                    ${visitor.approved_at ? `<p><strong>Approved At:</strong> ${new Date(visitor.approved_at).toLocaleDateString()}</p>` : ''}
                </div>
            </div>
        `;
        
        // Show/hide action buttons based on status
        updateVisitorActionButtons(visitor.status);
        
        document.getElementById('visitorDetailsModal').classList.add('show');
    } catch (error) {
        console.error('Error loading visitor details:', error);
        alert('Failed to load visitor details');
    }
}

// Update visitor action buttons visibility
function updateVisitorActionButtons(status) {
    const approveBtn = document.getElementById('approveVisitorBtn');
    const rejectBtn = document.getElementById('rejectVisitorBtn');
    const checkInBtn = document.getElementById('checkInVisitorBtn');
    const checkOutBtn = document.getElementById('checkOutVisitorBtn');
    
    // Hide all buttons first
    [approveBtn, rejectBtn, checkInBtn, checkOutBtn].forEach(btn => {
        if (btn) btn.style.display = 'none';
    });
    
    // Show appropriate buttons based on status
    switch (status) {
        case 'pending':
            if (approveBtn) approveBtn.style.display = 'inline-block';
            if (rejectBtn) rejectBtn.style.display = 'inline-block';
            break;
        case 'approved':
            if (checkInBtn) checkInBtn.style.display = 'inline-block';
            break;
        case 'checked_in':
            if (checkOutBtn) checkOutBtn.style.display = 'inline-block';
            break;
    }
}

// Approve visitor
async function approveVisitor(id) {
    if (!confirm('Are you sure you want to approve this visitor pass?')) return;
    
    try {
        const response = await fetch(`${API_URL}/visitors/${id}/status`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'approved', strategy: 'auto' })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            alert('Visitor pass approved successfully');
            loadVisitors();
            document.getElementById('visitorDetailsModal').classList.remove('show');
        } else {
            alert('Failed to approve visitor: ' + result.message);
        }
    } catch (error) {
        console.error('Error approving visitor:', error);
        alert('Failed to approve visitor');
    }
}

// Reject visitor
async function rejectVisitor(id) {
    if (!confirm('Are you sure you want to reject this visitor pass?')) return;
    
    try {
        const response = await fetch(`${API_URL}/visitors/${id}/status`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'rejected', strategy: 'manual' })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            alert('Visitor pass rejected');
            loadVisitors();
            document.getElementById('visitorDetailsModal').classList.remove('show');
        } else {
            alert('Failed to reject visitor: ' + result.message);
        }
    } catch (error) {
        console.error('Error rejecting visitor:', error);
        alert('Failed to reject visitor');
    }
}

// Check in visitor
async function checkInVisitor(id) {
    const notes = prompt('Enter any notes for check-in (optional):') || '';
    
    try {
        const response = await fetch(`${API_URL}/visitors/${id}/log-entry`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ action: 'entry', notes })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            alert('Visitor checked in successfully');
            loadVisitors();
            document.getElementById('visitorDetailsModal').classList.remove('show');
        } else {
            alert('Failed to check in visitor: ' + result.message);
        }
    } catch (error) {
        console.error('Error checking in visitor:', error);
        alert('Failed to check in visitor');
    }
}

// Check out visitor
async function checkOutVisitor(id) {
    const notes = prompt('Enter any notes for check-out (optional):') || '';
    
    try {
        const response = await fetch(`${API_URL}/visitors/${id}/log-entry`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ action: 'exit', notes })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            alert('Visitor checked out successfully');
            loadVisitors();
            document.getElementById('visitorDetailsModal').classList.remove('show');
        } else {
            alert('Failed to check out visitor: ' + result.message);
        }
    } catch (error) {
        console.error('Error checking out visitor:', error);
        alert('Failed to check out visitor');
    }
}

// View visitor logs
async function viewVisitorLogs(id) {
    try {
        const response = await fetch(`${API_URL}/visitors/logs/all?passId=${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const logs = await response.json();
        
        const tbody = document.querySelector('#visitorLogsTable tbody');
        if (!tbody) return;
        
        if (!logs || logs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;">No logs found for this visitor</td></tr>';
        } else {
            tbody.innerHTML = logs.map(log => {
                const duration = log.exit_time ? 
                    Math.round((new Date(log.exit_time) - new Date(log.entry_time)) / (1000 * 60)) + ' min' : 
                    'Still inside';
                
                return `
                    <tr>
                        <td>${new Date(log.entry_time).toLocaleString()}</td>
                        <td>${log.exit_time ? new Date(log.exit_time).toLocaleString() : 'Still inside'}</td>
                        <td>${duration}</td>
                        <td>${log.entry_by_name || 'N/A'}</td>
                        <td>${log.exit_by_name || 'N/A'}</td>
                        <td>${log.entry_notes || log.exit_notes || '-'}</td>
                    </tr>
                `;
            }).join('');
        }
        
        document.getElementById('visitorLogsModal').classList.add('show');
    } catch (error) {
        console.error('Error loading visitor logs:', error);
        alert('Failed to load visitor logs');
    }
}

// Export visitors data
async function exportVisitorsData() {
    try {
        const response = await fetch(`${API_URL}/export/visitors/json`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        // Create and download JSON file
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `visitors_export_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        alert('Visitor data exported successfully');
    } catch (error) {
        console.error('Error exporting visitors:', error);
        alert('Failed to export visitor data');
    }
}

// Visitor search and filter functionality
const visitorSearch = document.getElementById('visitorSearch');
const visitorStatusFilter = document.getElementById('visitorStatusFilter');

if (visitorSearch) {
    visitorSearch.addEventListener('input', filterVisitors);
}

if (visitorStatusFilter) {
    visitorStatusFilter.addEventListener('change', filterVisitors);
}

function filterVisitors() {
    const searchTerm = visitorSearch ? visitorSearch.value.toLowerCase() : '';
    const statusFilter = visitorStatusFilter ? visitorStatusFilter.value : '';
    
    let filtered = allVisitors;
    
    // Apply search filter
    if (searchTerm) {
        filtered = filtered.filter(v => 
            v.visitor_name.toLowerCase().includes(searchTerm) ||
            v.resident_name.toLowerCase().includes(searchTerm) ||
            v.unit.toLowerCase().includes(searchTerm) ||
            v.visit_purpose.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply status filter
    if (statusFilter) {
        filtered = filtered.filter(v => v.status === statusFilter);
    }
    
    renderVisitors(filtered);
}

// Visitor modal event listeners
const visitorDetailsModal = document.getElementById('visitorDetailsModal');
const visitorDetailsClose = document.getElementById('visitorDetailsClose');
const visitorLogsModal = document.getElementById('visitorLogsModal');
const visitorLogsClose = document.getElementById('visitorLogsClose');
const exportVisitorsBtn = document.getElementById('exportVisitorsBtn');

if (visitorDetailsClose) {
    visitorDetailsClose.addEventListener('click', () => {
        visitorDetailsModal.classList.remove('show');
    });
}

if (visitorLogsClose) {
    visitorLogsClose.addEventListener('click', () => {
        visitorLogsModal.classList.remove('show');
    });
}

if (exportVisitorsBtn) {
    exportVisitorsBtn.addEventListener('click', exportVisitorsData);
}

// Visitor action button event listeners
const approveVisitorBtn = document.getElementById('approveVisitorBtn');
const rejectVisitorBtn = document.getElementById('rejectVisitorBtn');
const checkInVisitorBtn = document.getElementById('checkInVisitorBtn');
const checkOutVisitorBtn = document.getElementById('checkOutVisitorBtn');

if (approveVisitorBtn) {
    approveVisitorBtn.addEventListener('click', () => {
        if (currentVisitorId) approveVisitor(currentVisitorId);
    });
}

if (rejectVisitorBtn) {
    rejectVisitorBtn.addEventListener('click', () => {
        if (currentVisitorId) rejectVisitor(currentVisitorId);
    });
}

if (checkInVisitorBtn) {
    checkInVisitorBtn.addEventListener('click', () => {
        if (currentVisitorId) checkInVisitor(currentVisitorId);
    });
}

if (checkOutVisitorBtn) {
    checkOutVisitorBtn.addEventListener('click', () => {
        if (currentVisitorId) checkOutVisitor(currentVisitorId);
    });
}

// ========================================
// ADD VISITOR FUNCTIONALITY
// ========================================

const addVisitorModal = document.getElementById('addVisitorModal');
const addVisitorBtn = document.getElementById('addVisitorBtn');
const addVisitorClose = document.getElementById('addVisitorClose');
const addVisitorCancelBtn = document.getElementById('addVisitorCancelBtn');
const addVisitorForm = document.getElementById('addVisitorForm');

// Open Add Visitor Modal
if (addVisitorBtn) {
    addVisitorBtn.addEventListener('click', async () => {
        await populateResidentDropdown();
        setDefaultVisitDateTime();
        clearFormErrors();
        addVisitorForm.reset();
        addVisitorModal.classList.add('show');
    });
}

// Close Add Visitor Modal
if (addVisitorClose) {
    addVisitorClose.addEventListener('click', () => {
        addVisitorModal.classList.remove('show');
    });
}

if (addVisitorCancelBtn) {
    addVisitorCancelBtn.addEventListener('click', () => {
        addVisitorModal.classList.remove('show');
    });
}

// Populate resident dropdown
async function populateResidentDropdown() {
    try {
        const response = await fetch(`${API_URL}/residents`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const residents = await response.json();
        
        const select = document.getElementById('visitorResidentSelect');
        if (select) {
            select.innerHTML = '<option value="">Select Resident</option>';
            residents.forEach(r => {
                select.innerHTML += `<option value="${r.id}">${r.name} (Unit ${r.unit})</option>`;
            });
        }
    } catch (error) {
        console.error('Error loading residents:', error);
        alert('Failed to load residents');
    }
}

// Set default date and time
function setDefaultVisitDateTime() {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().slice(0, 5);
    
    const visitDateInput = document.getElementById('visitDateInput');
    const visitTimeInput = document.getElementById('visitTimeInput');
    
    if (visitDateInput) visitDateInput.value = today;
    if (visitTimeInput) visitTimeInput.value = currentTime;
}

// Clear form errors
function clearFormErrors() {
    document.querySelectorAll('.error-text').forEach(el => {
        el.textContent = '';
    });
}

// Visitor form validation
function validateVisitorForm(data) {
    const errors = {};
    
    if (!data.residentId) {
        errors.residentId = 'Please select a resident';
    }
    
    if (!data.visitorName || data.visitorName.trim().length < 2) {
        errors.visitorName = 'Visitor name must be at least 2 characters';
    }
    
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    if (data.visitorPhone && data.visitorPhone.length > 0 && data.visitorPhone.length < 10) {
        errors.visitorPhone = 'Please enter a valid phone number';
    }
    
    if (!data.visitorIdType) {
        errors.visitorIdType = 'Please select an ID type';
    }
    
    if (!data.visitorIdNumber || data.visitorIdNumber.trim().length < 3) {
        errors.visitorIdNumber = 'ID number must be at least 3 characters';
    }
    
    if (!data.visitPurpose) {
        errors.visitPurpose = 'Please select visit purpose';
    }
    
    // Validate visit date (should not be in the past)
    if (data.visitDate) {
        const visitDate = new Date(data.visitDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (visitDate < today) {
            errors.visitDate = 'Visit date cannot be in the past';
        }
    }
    
    // Validate visit time
    if (data.visitDate && data.visitTime) {
        const visitDateTime = new Date(`${data.visitDate}T${data.visitTime}`);
        const now = new Date();
        
        // If visit is today, check if time is in the past
        const visitDate = new Date(data.visitDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (visitDate.getTime() === today.getTime() && visitDateTime <= now) {
            errors.visitTime = 'Visit time cannot be in the past';
        }
    }
    
    return errors;
}

// Handle Add Visitor Form Submission
if (addVisitorForm) {
    addVisitorForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Clear previous errors
        clearFormErrors();
        
        const formData = new FormData(e.target);
        let data = Object.fromEntries(formData);
        
        // Validate form data
        const errors = validateVisitorForm(data);
        if (Object.keys(errors).length > 0) {
            displayFormErrors(errors);
            return;
        }
        
        // Sanitize and prepare data
        data = sanitizeVisitorFormData(data);
        
        try {
            const response = await fetch(`${API_URL}/visitors`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    residentId: parseInt(data.residentId),
                    visitorName: data.visitorName,
                    visitorPhone: data.visitorPhone || null,
                    visitorIdType: data.visitorIdType,
                    visitorIdNumber: data.visitorIdNumber,
                    visitPurpose: data.visitPurpose,
                    expectedDuration: parseInt(data.expectedDuration),
                    visitDate: data.visitDate,
                    visitTime: data.visitTime
                })
            });
            
            const result = await response.json();
            
            if (response.ok) {
                alert('Visitor pass created successfully! Pass ID: ' + result.data.id);
                addVisitorForm.reset();
                addVisitorModal.classList.remove('show');
                loadVisitors(); // Refresh the visitors table
            } else {
                alert('Failed to create visitor pass: ' + result.message);
            }
        } catch (error) {
            console.error('Error creating visitor pass:', error);
            alert('Failed to create visitor pass. Please try again.');
        }
    });
}

// Sanitize visitor form data
function sanitizeVisitorFormData(data) {
    const sanitized = {};
    Object.keys(data).forEach(key => {
        if (typeof data[key] === 'string') {
            sanitized[key] = sanitizeInput(data[key]);
        } else {
            sanitized[key] = data[key];
        }
    });
    return sanitized;
}

// Display form errors
function displayFormErrors(errors) {
    Object.keys(errors).forEach(field => {
        const errorEl = document.querySelector(`[data-field="${field}"]`);
        if (errorEl) {
            errorEl.textContent = errors[field];
        }
    });
}

// Close modals when clicking outside
[visitorDetailsModal, visitorLogsModal, addVisitorModal].forEach(modal => {
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    }
});
        console.log();
