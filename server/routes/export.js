const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// Export invoices as JSON (for client-side PDF generation)
router.get('/invoices/json', authMiddleware, async (req, res) => {
    try {
        const invoices = await db.query(`
            SELECT i.*, r.name as resident_name, r.unit, r.email 
            FROM invoices i 
            LEFT JOIN residents r ON i.resident_id = r.id 
            ORDER BY i.id DESC
        `);
        
        res.json({
            title: 'Invoices Export',
            generatedAt: new Date().toLocaleDateString(),
            totalRecords: invoices.length,
            data: invoices
        });
    } catch (error) {
        console.error('Error exporting invoices:', error);
        res.status(500).json({ message: 'Failed to export invoices' });
    }
});

// Export residents as JSON
router.get('/residents/json', authMiddleware, async (req, res) => {
    try {
        const residents = await db.query('SELECT * FROM residents ORDER BY id DESC');
        
        res.json({
            title: 'Residents Export',
            generatedAt: new Date().toLocaleDateString(),
            totalRecords: residents.length,
            data: residents
        });
    } catch (error) {
        console.error('Error exporting residents:', error);
        res.status(500).json({ message: 'Failed to export residents' });
    }
});

// Export maintenance requests as JSON
router.get('/maintenance/json', authMiddleware, async (req, res) => {
    try {
        const requests = await db.query(`
            SELECT m.*, r.name as resident_name, r.unit
            FROM maintenance_requests m 
            LEFT JOIN residents r ON m.resident_id = r.id 
            ORDER BY m.id DESC
        `);
        
        res.json({
            title: 'Maintenance Requests Export',
            generatedAt: new Date().toLocaleDateString(),
            totalRecords: requests.length,
            data: requests
        });
    } catch (error) {
        console.error('Error exporting maintenance:', error);
        res.status(500).json({ message: 'Failed to export maintenance' });
    }
});

// Export payment report as JSON
router.get('/payment-report/json', authMiddleware, async (req, res) => {
    try {
        const payments = await db.query(`
            SELECT p.*, i.resident_id, r.name as resident_name
            FROM payments p 
            LEFT JOIN invoices i ON p.invoice_id = i.id 
            LEFT JOIN residents r ON i.resident_id = r.id
            ORDER BY p.payment_date DESC
        `);
        
        const totalAmount = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
        const thisMonth = payments.filter(p => {
            const date = new Date(p.payment_date);
            const now = new Date();
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        }).length;
        
        res.json({
            title: 'Payment Report',
            generatedAt: new Date().toLocaleDateString(),
            summary: {
                totalPayments: payments.length,
                totalAmount: totalAmount.toFixed(2),
                thisMonth: thisMonth
            },
            data: payments
        });
    } catch (error) {
        console.error('Error exporting payment report:', error);
        res.status(500).json({ message: 'Failed to export payment report' });
    }
});

// Export as CSV (simple implementation)
router.get('/invoices/csv', authMiddleware, async (req, res) => {
    try {
        const invoices = await db.query(`
            SELECT i.*, r.name as resident_name, r.unit
            FROM invoices i 
            LEFT JOIN residents r ON i.resident_id = r.id 
            ORDER BY i.id DESC
        `);
        
        let csv = 'ID,Resident,Unit,Amount,Due Date,Status,Description\n';
        invoices.forEach(inv => {
            csv += `${inv.id},"${inv.resident_name}","${inv.unit}",${inv.amount},"${new Date(inv.due_date).toLocaleDateString()}","${inv.status}","${inv.description || ''}"\n`;
        });
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="invoices.csv"');
        res.send(csv);
    } catch (error) {
        console.error('Error exporting CSV:', error);
        res.status(500).json({ message: 'Failed to export CSV' });
    }
});

// Export residents as CSV
router.get('/residents/csv', authMiddleware, async (req, res) => {
    try {
        const residents = await db.query('SELECT * FROM residents ORDER BY id DESC');
        
        let csv = 'ID,Name,Unit,Email,Phone,Created Date\n';
        residents.forEach(r => {
            csv += `${r.id},"${r.name}","${r.unit}","${r.email}","${r.phone}","${new Date(r.created_at).toLocaleDateString()}"\n`;
        });
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="residents.csv"');
        res.send(csv);
    } catch (error) {
        console.error('Error exporting residents CSV:', error);
        res.status(500).json({ message: 'Failed to export residents' });
    }
});

// Export visitors as JSON
router.get('/visitors/json', authMiddleware, async (req, res) => {
    try {
        const visitors = await db.query(`
            SELECT vp.*, r.name as resident_name, r.unit, r.email as resident_email,
                   u1.username as approved_by_name
            FROM visitor_passes vp
            LEFT JOIN residents r ON vp.resident_id = r.id
            LEFT JOIN users u1 ON vp.approved_by = u1.id
            ORDER BY vp.id DESC
        `);
        
        res.json({
            title: 'Visitors Export',
            generatedAt: new Date().toLocaleDateString(),
            totalRecords: visitors.length,
            data: visitors
        });
    } catch (error) {
        console.error('Error exporting visitors:', error);
        res.status(500).json({ message: 'Failed to export visitors' });
    }
});

// Export visitors as CSV
router.get('/visitors/csv', authMiddleware, async (req, res) => {
    try {
        const visitors = await db.query(`
            SELECT vp.*, r.name as resident_name, r.unit
            FROM visitor_passes vp
            LEFT JOIN residents r ON vp.resident_id = r.id
            ORDER BY vp.id DESC
        `);
        
        let csv = 'ID,Visitor Name,Resident,Unit,Phone,Purpose,ID Type,ID Number,Date,Time,Status,Duration (min)\n';
        visitors.forEach(v => {
            csv += `${v.id},"${v.visitor_name}","${v.resident_name}","${v.unit}","${v.visitor_phone || ''}","${v.visit_purpose}","${v.visitor_id_type}","${v.visitor_id_number}","${new Date(v.visit_date).toLocaleDateString()}","${v.visit_time}","${v.status}",${v.expected_duration}\n`;
        });
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="visitors.csv"');
        res.send(csv);
    } catch (error) {
        console.error('Error exporting visitors CSV:', error);
        res.status(500).json({ message: 'Failed to export visitors' });
    }
});

// Export visitor logs as JSON
router.get('/visitor-logs/json', authMiddleware, async (req, res) => {
    try {
        const logs = await db.query(`
            SELECT vl.*, vp.visitor_name, vp.visit_purpose, vp.visit_date, vp.visit_time,
                   r.name as resident_name, r.unit,
                   u1.username as entry_by_name, u2.username as exit_by_name
            FROM visitor_logs vl
            LEFT JOIN visitor_passes vp ON vl.pass_id = vp.id
            LEFT JOIN residents r ON vp.resident_id = r.id
            LEFT JOIN users u1 ON vl.entry_by = u1.id
            LEFT JOIN users u2 ON vl.exit_by = u2.id
            ORDER BY vl.entry_time DESC
        `);
        
        res.json({
            title: 'Visitor Logs Export',
            generatedAt: new Date().toLocaleDateString(),
            totalRecords: logs.length,
            data: logs
        });
    } catch (error) {
        console.error('Error exporting visitor logs:', error);
        res.status(500).json({ message: 'Failed to export visitor logs' });
    }
});

module.exports = router;
