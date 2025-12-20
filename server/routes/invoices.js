const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { sendEmail } = require('../config/email');

// Get all invoices
router.get('/', authMiddleware, async (req, res) => {
    try {
        const invoices = await db.query(`
            SELECT i.*, r.name as resident_name 
            FROM invoices i 
            LEFT JOIN residents r ON i.resident_id = r.id 
            ORDER BY i.id DESC
        `);
        res.json(invoices);
    } catch (error) {
        console.error('Error fetching invoices:', error);
        res.status(500).json({ message: 'Failed to fetch invoices' });
    }
});

// Get invoices by resident
router.get('/resident/:residentId', authMiddleware, async (req, res) => {
    try {
        const invoices = await db.query(`
            SELECT i.*, r.name as resident_name 
            FROM invoices i 
            LEFT JOIN residents r ON i.resident_id = r.id 
            WHERE i.resident_id = ? 
            ORDER BY i.id DESC
        `, [req.params.residentId]);
        res.json(invoices);
    } catch (error) {
        console.error('Error fetching invoices:', error);
        res.status(500).json({ message: 'Failed to fetch invoices' });
    }
});

// Create invoice
router.post('/', authMiddleware, roleMiddleware(['admin', 'accountant']), async (req, res) => {
    try {
        const { residentId, amount, dueDate, description } = req.body;
        
        const result = await db.query(
            'INSERT INTO invoices (resident_id, amount, due_date, description, status) VALUES (?, ?, ?, ?, ?)',
            [residentId, amount, dueDate, description || '', 'pending']
        );
        
        // Get resident info for email
        const resident = await db.query('SELECT * FROM residents WHERE id = ?', [residentId]);
        if (resident && resident[0] && resident[0].email) {
            const invoice = { id: result.insertId, amount, due_date: dueDate, description };
            sendEmail(resident[0].email, 'invoiceCreated', [resident[0], invoice]);
        }
        
        res.status(201).json({ 
            message: 'Invoice created successfully',
            id: result.insertId 
        });
    } catch (error) {
        console.error('Error creating invoice:', error);
        res.status(500).json({ message: 'Failed to create invoice' });
    }
});

// Update invoice status
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { status } = req.body;
        const paidDate = status === 'paid' ? new Date().toISOString() : null;
        
        await db.query(
            'UPDATE invoices SET status = ?, paid_date = ? WHERE id = ?',
            [status, paidDate, req.params.id]
        );
        
        // Send payment confirmation email if status changed to paid
        if (status === 'paid') {
            const invoice = await db.query(
                'SELECT i.*, r.email, r.name FROM invoices i LEFT JOIN residents r ON i.resident_id = r.id WHERE i.id = ?',
                [req.params.id]
            );
            
            if (invoice && invoice[0] && invoice[0].email) {
                const payment = { 
                    amount: invoice[0].amount, 
                    invoice_id: req.params.id,
                    payment_method: 'Online'
                };
                sendEmail(invoice[0].email, 'paymentConfirmation', [invoice[0], payment]);
            }
        }
        
        res.json({ message: 'Invoice updated successfully' });
    } catch (error) {
        console.error('Error updating invoice:', error);
        res.status(500).json({ message: 'Failed to update invoice' });
    }
});

// Delete invoice
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    try {
        await db.query('DELETE FROM invoices WHERE id = ?', [req.params.id]);
        res.json({ message: 'Invoice deleted successfully' });
    } catch (error) {
        console.error('Error deleting invoice:', error);
        res.status(500).json({ message: 'Failed to delete invoice' });
    }
});

// Bulk invoice creation
router.post('/bulk/create', authMiddleware, roleMiddleware(['admin', 'accountant']), async (req, res) => {
    try {
        const { amount, dueDate, description, residentIds } = req.body;
        
        if (!residentIds || !Array.isArray(residentIds) || residentIds.length === 0) {
            return res.status(400).json({ message: 'Please select at least one resident' });
        }
        
        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }
        
        let successCount = 0;
        const failures = [];
        
        for (const residentId of residentIds) {
            try {
                await db.query(
                    'INSERT INTO invoices (resident_id, amount, due_date, description, status) VALUES (?, ?, ?, ?, ?)',
                    [residentId, amount, dueDate, description || '', 'pending']
                );
                successCount++;
            } catch (error) {
                failures.push({ residentId, error: error.message });
            }
        }
        
        res.status(201).json({ 
            message: `Bulk invoice creation completed. ${successCount} invoices created successfully.`,
            successCount,
            failures
        });
    } catch (error) {
        console.error('Error creating bulk invoices:', error);
        res.status(500).json({ message: 'Failed to create bulk invoices' });
    }
});

module.exports = router;
