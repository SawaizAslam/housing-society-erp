const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { sendEmail } = require('../config/email');

// Get all recurring invoices
router.get('/', authMiddleware, async (req, res) => {
    try {
        const recurring = await db.query(`
            SELECT ri.*, r.name as resident_name, r.email
            FROM recurring_invoices ri
            LEFT JOIN residents r ON ri.resident_id = r.id
            ORDER BY ri.id DESC
        `);
        res.json(recurring);
    } catch (error) {
        console.error('Error fetching recurring invoices:', error);
        res.status(500).json({ message: 'Failed to fetch recurring invoices' });
    }
});

// Get recurring invoices by resident
router.get('/resident/:residentId', authMiddleware, async (req, res) => {
    try {
        const recurring = await db.query(`
            SELECT ri.*, r.name as resident_name
            FROM recurring_invoices ri
            LEFT JOIN residents r ON ri.resident_id = r.id
            WHERE ri.resident_id = ? AND ri.is_active = 1
            ORDER BY ri.id DESC
        `, [req.params.residentId]);
        res.json(recurring);
    } catch (error) {
        console.error('Error fetching recurring invoices:', error);
        res.status(500).json({ message: 'Failed to fetch recurring invoices' });
    }
});

// Create recurring invoice
router.post('/', authMiddleware, roleMiddleware(['admin', 'accountant']), async (req, res) => {
    try {
        const { residentId, amount, description, frequency, startDate, endDate, dueDay } = req.body;
        
        // Calculate next due date
        const nextDueDate = calculateNextDueDate(new Date(startDate), frequency, dueDay);
        
        const result = await db.query(
            `INSERT INTO recurring_invoices 
            (resident_id, amount, description, frequency, start_date, end_date, due_day, next_due_date, is_active) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [residentId, amount, description || '', frequency, startDate, endDate || null, dueDay || 15, nextDueDate.toISOString().split('T')[0], 1]
        );
        
        res.status(201).json({
            message: 'Recurring invoice created successfully',
            id: result.insertId
        });
    } catch (error) {
        console.error('Error creating recurring invoice:', error);
        res.status(500).json({ message: 'Failed to create recurring invoice' });
    }
});

// Update recurring invoice
router.put('/:id', authMiddleware, roleMiddleware(['admin', 'accountant']), async (req, res) => {
    try {
        const { amount, description, frequency, startDate, endDate, dueDay, isActive } = req.body;
        
        await db.query(
            `UPDATE recurring_invoices 
            SET amount = ?, description = ?, frequency = ?, start_date = ?, end_date = ?, due_day = ?, is_active = ?
            WHERE id = ?`,
            [amount, description, frequency, startDate, endDate || null, dueDay, isActive ? 1 : 0, req.params.id]
        );
        
        res.json({ message: 'Recurring invoice updated successfully' });
    } catch (error) {
        console.error('Error updating recurring invoice:', error);
        res.status(500).json({ message: 'Failed to update recurring invoice' });
    }
});

// Deactivate recurring invoice
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    try {
        await db.query('UPDATE recurring_invoices SET is_active = 0 WHERE id = ?', [req.params.id]);
        res.json({ message: 'Recurring invoice deactivated successfully' });
    } catch (error) {
        console.error('Error deactivating recurring invoice:', error);
        res.status(500).json({ message: 'Failed to deactivate recurring invoice' });
    }
});

// Generate invoices from recurring templates
router.post('/generate/now', authMiddleware, roleMiddleware(['admin', 'accountant']), async (req, res) => {
    try {
        const recurring = await db.query(
            `SELECT ri.*, r.name, r.email
            FROM recurring_invoices ri
            LEFT JOIN residents r ON ri.resident_id = r.id
            WHERE ri.is_active = 1 AND (ri.next_due_date IS NULL OR ri.next_due_date <= DATE('now'))`
        );
        
        let generatedCount = 0;
        const errors = [];
        
        for (const template of recurring) {
            try {
                // Check if invoice already exists for this period
                const existing = await db.query(
                    `SELECT id FROM invoices 
                    WHERE resident_id = ? AND due_date = ? AND description LIKE ?`,
                    [template.resident_id, template.next_due_date, `%${template.description}%`]
                );
                
                if (existing.length > 0) continue;
                
                // Create invoice from template
                const result = await db.query(
                    `INSERT INTO invoices (resident_id, amount, due_date, description, status) 
                    VALUES (?, ?, ?, ?, ?)`,
                    [
                        template.resident_id,
                        template.amount,
                        template.next_due_date,
                        template.description || `${template.frequency} fee`,
                        'pending'
                    ]
                );
                
                // Update next due date
                const newNextDue = calculateNextDueDate(new Date(template.next_due_date), template.frequency, template.due_day);
                
                // Check if end date has passed
                const isActive = template.end_date ? new Date(template.end_date) > newNextDue ? 1 : 0 : 1;
                
                await db.query(
                    `UPDATE recurring_invoices SET last_generated_date = DATE('now'), next_due_date = ?, is_active = ? WHERE id = ?`,
                    [newNextDue.toISOString().split('T')[0], isActive, template.id]
                );
                
                // Send email notification
                if (template.email) {
                    const invoice = { 
                        id: result.insertId, 
                        amount: template.amount, 
                        due_date: template.next_due_date, 
                        description: template.description 
                    };
                    sendEmail(template.email, 'invoiceCreated', [{ name: template.name, email: template.email }, invoice]);
                }
                
                generatedCount++;
            } catch (error) {
                errors.push({ templateId: template.id, error: error.message });
            }
        }
        
        res.json({
            message: `Generated ${generatedCount} invoices from recurring templates`,
            generatedCount,
            errors
        });
    } catch (error) {
        console.error('Error generating invoices:', error);
        res.status(500).json({ message: 'Failed to generate invoices' });
    }
});

// Helper function to calculate next due date
function calculateNextDueDate(currentDate, frequency, dueDay) {
    const nextDate = new Date(currentDate);
    
    switch (frequency) {
        case 'monthly':
            nextDate.setMonth(nextDate.getMonth() + 1);
            break;
        case 'quarterly':
            nextDate.setMonth(nextDate.getMonth() + 3);
            break;
        case 'semi-annual':
            nextDate.setMonth(nextDate.getMonth() + 6);
            break;
        case 'annual':
            nextDate.setFullYear(nextDate.getFullYear() + 1);
            break;
    }
    
    nextDate.setDate(dueDay || 15);
    return nextDate;
}

module.exports = router;
