const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

// Payment report
router.get('/payments', authMiddleware, async (req, res) => {
    try {
        const payments = await db.query('SELECT * FROM payments');
        
        const totalPayments = payments.length;
        const totalAmount = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
        
        const now = new Date();
        const thisMonth = payments.filter(p => {
            const date = new Date(p.payment_date);
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        });
        const thisMonthAmount = thisMonth.reduce((sum, p) => sum + parseFloat(p.amount), 0);
        
        res.json({
            totalPayments,
            totalAmount,
            thisMonth: thisMonthAmount,
            payments: payments
        });
    } catch (error) {
        console.error('Error generating payment report:', error);
        res.status(500).json({ message: 'Failed to generate payment report' });
    }
});

// Maintenance report
router.get('/maintenance', authMiddleware, async (req, res) => {
    try {
        const requests = await db.query(`
            SELECT m.*, r.name as resident_name 
            FROM maintenance_requests m 
            LEFT JOIN residents r ON m.resident_id = r.id
        `);
        
        const totalRequests = requests.length;
        const openRequests = requests.filter(r => r.status === 'open').length;
        const closedRequests = requests.filter(r => r.status === 'closed').length;
        
        const byPriority = {
            high: requests.filter(r => r.priority === 'high').length,
            medium: requests.filter(r => r.priority === 'medium').length,
            low: requests.filter(r => r.priority === 'low').length
        };
        
        res.json({
            totalRequests,
            openRequests,
            closedRequests,
            byPriority,
            requests
        });
    } catch (error) {
        console.error('Error generating maintenance report:', error);
        res.status(500).json({ message: 'Failed to generate maintenance report' });
    }
});

module.exports = router;
