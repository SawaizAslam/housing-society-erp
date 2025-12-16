const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// Get all payments
router.get('/', authMiddleware, async (req, res) => {
    try {
        const payments = await db.query(`
            SELECT p.*, r.name as resident_name 
            FROM payments p 
            LEFT JOIN invoices i ON p.invoice_id = i.id 
            LEFT JOIN residents r ON i.resident_id = r.id 
            ORDER BY p.id DESC
        `);
        res.json(payments);
    } catch (error) {
        console.error('Error fetching payments:', error);
        res.status(500).json({ message: 'Failed to fetch payments' });
    }
});

// Get payments by resident
router.get('/resident/:residentId', authMiddleware, async (req, res) => {
    try {
        const payments = await db.query(`
            SELECT p.*, r.name as resident_name 
            FROM payments p 
            LEFT JOIN invoices i ON p.invoice_id = i.id 
            LEFT JOIN residents r ON i.resident_id = r.id 
            WHERE i.resident_id = ? 
            ORDER BY p.id DESC
        `, [req.params.residentId]);
        res.json(payments);
    } catch (error) {
        console.error('Error fetching payments:', error);
        res.status(500).json({ message: 'Failed to fetch payments' });
    }
});

// Create payment
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { invoiceId, amount, method } = req.body;
        
        // Start transaction
        const connection = await db.getConnection();
        await connection.beginTransaction();
        
        try {
            // Insert payment
            const result = await connection.query(
                'INSERT INTO payments (invoice_id, amount, payment_method) VALUES (?, ?, ?)',
                [invoiceId, amount, method]
            );
            
            // Update invoice status
            await connection.query(
                'UPDATE invoices SET status = ?, paid_date = datetime("now") WHERE id = ?',
                ['paid', invoiceId]
            );
            
            await connection.commit();
            connection.release();
            
            res.status(201).json({ 
                message: 'Payment processed successfully',
                id: result.insertId 
            });
        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }
    } catch (error) {
        console.error('Error processing payment:', error);
        res.status(500).json({ message: 'Failed to process payment' });
    }
});

module.exports = router;
