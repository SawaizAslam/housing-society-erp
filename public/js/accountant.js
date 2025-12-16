const API_URL = 'http://localhost:3000/api';
let token = localStorage.getItem('token');
let user = JSON.parse(localStorage.getItem('user'));

// Check authentication
if (!token || user.role !== 'accountant') {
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
        const [invoices, payments] = await Promise.all([
            fetch(`${API_URL}/invoices`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }).then(r => r.json()),
            fetch(`${API_URL}/payments`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }).then(r => r.json())
        ]);
        
        document.getElementById('totalInvoices').textContent = invoices.length;
        
        const thisMonth = payments
            .filter(p => isCurrentMonth(p.payment_date))
            .reduce((sum, p) => sum + parseFloat(p.amount), 0);
        document.getElementById('collectedAmount').textContent = `$${thisMonth.toFixed(2)}`;
        
        const pending = invoices
            .filter(inv => inv.status === 'pending')
            .reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
        document.getElementById('pendingAmount').textContent = `$${pending.toFixed(2)}`;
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
        case 'invoices':
            loadInvoices();
            break;
        case 'payments':
            loadPayments();
            break;
        case 'reports':
            // Reports loaded on button click
            break;
    }
}

// Load invoices
async function loadInvoices() {
    try {
        const response = await fetch(`${API_URL}/invoices`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const invoices = await response.json();
        
        const tbody = document.querySelector('#invoicesTable tbody');
        tbody.innerHTML = invoices.map(inv => `
            <tr>
                <td>${inv.id}</td>
                <td>${inv.resident_name}</td>
                <td>$${parseFloat(inv.amount).toFixed(2)}</td>
                <td>${new Date(inv.due_date).toLocaleDateString()}</td>
                <td><span class="status-badge status-${inv.status}">${inv.status}</span></td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading invoices:', error);
    }
}

// Load payments
async function loadPayments() {
    try {
        const response = await fetch(`${API_URL}/payments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const payments = await response.json();
        
        const tbody = document.querySelector('#paymentsTable tbody');
        tbody.innerHTML = payments.map(pay => `
            <tr>
                <td>${pay.id}</td>
                <td>${pay.invoice_id}</td>
                <td>${pay.resident_name}</td>
                <td>$${parseFloat(pay.amount).toFixed(2)}</td>
                <td>${new Date(pay.payment_date).toLocaleDateString()}</td>
                <td>${pay.payment_method}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading payments:', error);
    }
}

// Invoice modal
const invoiceModal = document.getElementById('invoiceModal');
const modalClose = invoiceModal.querySelector('.close');

document.getElementById('generateInvoiceBtn').addEventListener('click', async () => {
    // Load residents for dropdown
    try {
        const response = await fetch(`${API_URL}/residents`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const residents = await response.json();
        
        const select = document.querySelector('[name="residentId"]');
        select.innerHTML = '<option value="">Select Resident</option>' + 
            residents.map(r => `<option value="${r.id}">${r.name} (${r.unit})</option>`).join('');
        
        invoiceModal.classList.add('show');
    } catch (error) {
        console.error('Error loading residents:', error);
    }
});

modalClose.addEventListener('click', () => {
    invoiceModal.classList.remove('show');
});

document.getElementById('invoiceForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        const response = await fetch(`${API_URL}/invoices`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert('Invoice generated successfully!');
            invoiceModal.classList.remove('show');
            loadInvoices();
            loadDashboardStats();
        }
    } catch (error) {
        console.error('Error generating invoice:', error);
        alert('Failed to generate invoice');
    }
});

// Reports
document.getElementById('paymentReportBtn').addEventListener('click', async () => {
    try {
        const response = await fetch(`${API_URL}/reports/payments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const report = await response.json();
        
        const content = document.getElementById('reportContent');
        content.innerHTML = `
            <h3>Payment Report</h3>
            <p>Total Payments: ${report.totalPayments}</p>
            <p>Total Amount: $${report.totalAmount.toFixed(2)}</p>
            <p>This Month: $${report.thisMonth.toFixed(2)}</p>
        `;
    } catch (error) {
        console.error('Error loading report:', error);
    }
});

// Load initial data
loadDashboardStats();
