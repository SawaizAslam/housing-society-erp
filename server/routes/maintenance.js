const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { sendEmail } = require('../config/email');

// Get all maintenance requests
router.get('/', authMiddleware, async (req, res) => {
    try {
        const requests = await db.query(`
            SELECT m.*, r.name as resident_name 
            FROM maintenance_requests m 
            LEFT JOIN residents r ON m.resident_id = r.id 
            ORDER BY m.id DESC
        `);
        res.json(requests);
    } catch (error) {
        console.error('Error fetching maintenance requests:', error);
        res.status(500).json({ message: 'Failed to fetch maintenance requests' });
    }
});

// Get maintenance requests by resident
router.get('/resident/:residentId', authMiddleware, async (req, res) => {
    try {
        const requests = await db.query(`
            SELECT m.*, r.name as resident_name 
            FROM maintenance_requests m 
            LEFT JOIN residents r ON m.resident_id = r.id 
            WHERE m.resident_id = ? 
            ORDER BY m.id DESC
        `, [req.params.residentId]);
        res.json(requests);
    } catch (error) {
        console.error('Error fetching maintenance requests:', error);
        res.status(500).json({ message: 'Failed to fetch maintenance requests' });
    }
});

// Create maintenance request
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { residentId, issue, priority } = req.body;
        
        const result = await db.query(
            'INSERT INTO maintenance_requests (resident_id, issue, priority, status) VALUES (?, ?, ?, ?)',
            [residentId, issue, priority, 'open']
        );
        
        // Get resident info for email
        const resident = await db.query('SELECT * FROM residents WHERE id = ?', [residentId]);
        if (resident && resident[0] && resident[0].email) {
            const request = { id: result.insertId, issue, priority };
            sendEmail(resident[0].email, 'maintenanceCreated', [resident[0], request]);
        }
        
        res.status(201).json({ 
            message: 'Maintenance request created successfully',
            id: result.insertId 
        });
    } catch (error) {
        console.error('Error creating maintenance request:', error);
        res.status(500).json({ message: 'Failed to create maintenance request' });
    }
});

// Update maintenance request
router.put('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    try {
        const { status } = req.body;
        
        await db.query(
            'UPDATE maintenance_requests SET status = ? WHERE id = ?',
            [status, req.params.id]
        );
        
        res.json({ message: 'Maintenance request updated successfully' });
    } catch (error) {
        console.error('Error updating maintenance request:', error);
        res.status(500).json({ message: 'Failed to update maintenance request' });
    }
});

module.exports = router;
