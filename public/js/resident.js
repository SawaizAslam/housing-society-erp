const API_URL = 'http://localhost:3000/api';
let token = localStorage.getItem('token');
let user = JSON.parse(localStorage.getItem('user'));

// Check authentication
if (!token || user.role !== 'resident') {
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
        
        document.querySelectorAll('.nav-menu a').forEach(a => a.classList.remove('active'));
        e.target.classList.add('active');
        
        document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
        document.getElementById(section).classList.add('active');
        
        loadSectionData(section);
    });
});

// Load dashboard stats
async function loadDashboardStats() {
    try {
        const [invoices, maintenance] = await Promise.all([
            fetch(`${API_URL}/invoices/resident/${user.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }).then(r => r.json()),
            fetch(`${API_URL}/maintenance/resident/${user.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }).then(r => r.json())
        ]);
        
        const pending = invoices.filter(inv => inv.status === 'pending');
        document.getElementById('pendingInvoices').textContent = pending.length;
        
        const totalDue = pending.reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
        document.getElementById('totalDue').textContent = `$${totalDue.toFixed(2)}`;
        
        const open = maintenance.filter(m => m.status === 'open');
        document.getElementById('openRequests').textContent = open.length;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load section data
async function loadSectionData(section) {
    switch (section) {
        case 'overview':
            loadDashboardStats();
            break;
        case 'invoices':
            loadInvoices();
            break;
        case 'payments':
            loadPayments();
            break;
        case 'maintenance':
            loadMaintenance();
            break;
    }
}

// Load invoices
async function loadInvoices() {
    try {
        const response = await fetch(`${API_URL}/invoices/resident/${user.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const invoices = await response.json();
        
        const tbody = document.querySelector('#invoicesTable tbody');
        tbody.innerHTML = invoices.map(inv => `
            <tr>
                <td>${inv.id}</td>
                <td>$${parseFloat(inv.amount).toFixed(2)}</td>
                <td>${new Date(inv.due_date).toLocaleDateString()}</td>
                <td><span class="status-badge status-${inv.status}">${inv.status}</span></td>
                <td>
                    ${inv.status === 'pending' ? 
                        `<button class="btn btn-success" onclick="payInvoice(${inv.id}, ${inv.amount})">Pay</button>` : 
                        'Paid'}
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading invoices:', error);
    }
}

// Load payments
async function loadPayments() {
    try {
        const response = await fetch(`${API_URL}/payments/resident/${user.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const payments = await response.json();
        
        const tbody = document.querySelector('#paymentsTable tbody');
        tbody.innerHTML = payments.map(pay => `
            <tr>
                <td>${pay.id}</td>
                <td>${pay.invoice_id}</td>
                <td>$${parseFloat(pay.amount).toFixed(2)}</td>
                <td>${new Date(pay.payment_date).toLocaleDateString()}</td>
                <td>${pay.payment_method}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading payments:', error);
    }
}

// Load maintenance
async function loadMaintenance() {
    try {
        const response = await fetch(`${API_URL}/maintenance/resident/${user.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const requests = await response.json();
        
        const tbody = document.querySelector('#maintenanceTable tbody');
        tbody.innerHTML = requests.map(req => `
            <tr>
                <td>${req.id}</td>
                <td>${req.issue}</td>
                <td>${req.priority}</td>
                <td><span class="status-badge status-${req.status}">${req.status}</span></td>
                <td>${new Date(req.created_at).toLocaleDateString()}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading maintenance:', error);
    }
}

// Payment modal
const paymentModal = document.getElementById('paymentModal');
const paymentClose = paymentModal.querySelector('.close');

function payInvoice(invoiceId, amount) {
    document.querySelector('[name="invoiceId"]').value = invoiceId;
    document.querySelector('[name="amount"]').value = amount;
    paymentModal.classList.add('show');
}

paymentClose.addEventListener('click', () => {
    paymentModal.classList.remove('show');
});

document.getElementById('paymentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        const response = await fetch(`${API_URL}/payments`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert('Payment successful!');
            paymentModal.classList.remove('show');
            loadInvoices();
            loadDashboardStats();
        }
    } catch (error) {
        console.error('Error processing payment:', error);
        alert('Payment failed');
    }
});

// Maintenance modal
const maintenanceModal = document.getElementById('maintenanceModal');
const maintenanceClose = maintenanceModal.querySelector('.close');

document.getElementById('newRequestBtn').addEventListener('click', () => {
    document.getElementById('maintenanceForm').reset();
    maintenanceModal.classList.add('show');
});

maintenanceClose.addEventListener('click', () => {
    maintenanceModal.classList.remove('show');
});

document.getElementById('maintenanceForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    data.residentId = user.id;
    
    try {
        const response = await fetch(`${API_URL}/maintenance`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert('Request submitted successfully!');
            maintenanceModal.classList.remove('show');
            loadMaintenance();
            loadDashboardStats();
        }
    } catch (error) {
        console.error('Error submitting request:', error);
        alert('Failed to submit request');
    }
});

// Load initial data
loadDashboardStats();
