const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// Get all residents
router.get('/', authMiddleware, async (req, res) => {
    try {
        const residents = await db.query('SELECT * FROM residents ORDER BY id DESC');
        res.json(residents);
    } catch (error) {
        console.error('Error fetching residents:', error);
        res.status(500).json({ message: 'Failed to fetch residents' });
    }
});

// Get resident by ID
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const residents = await db.query('SELECT * FROM residents WHERE id = ?', [req.params.id]);
        if (residents.length === 0) {
            return res.status(404).json({ message: 'Resident not found' });
        }
        res.json(residents[0]);
    } catch (error) {
        console.error('Error fetching resident:', error);
        res.status(500).json({ message: 'Failed to fetch resident' });
    }
});

// Create resident
router.post('/', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    try {
        const { name, unit, email, phone } = req.body;
        
        const result = await db.query(
            'INSERT INTO residents (name, unit, email, phone) VALUES (?, ?, ?, ?)',
            [name, unit, email, phone]
        );
        
        res.status(201).json({ 
            message: 'Resident created successfully',
            id: result.insertId 
        });
    } catch (error) {
        console.error('Error creating resident:', error);
        res.status(500).json({ message: 'Failed to create resident' });
    }
});

// Update resident
router.put('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    try {
        const { name, unit, email, phone } = req.body;
        
        await db.query(
            'UPDATE residents SET name = ?, unit = ?, email = ?, phone = ? WHERE id = ?',
            [name, unit, email, phone, req.params.id]
        );
        
        res.json({ message: 'Resident updated successfully' });
    } catch (error) {
        console.error('Error updating resident:', error);
        res.status(500).json({ message: 'Failed to update resident' });
    }
});

// Delete resident
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    try {
        await db.query('DELETE FROM residents WHERE id = ?', [req.params.id]);
        res.json({ message: 'Resident deleted successfully' });
    } catch (error) {
        console.error('Error deleting resident:', error);
        res.status(500).json({ message: 'Failed to delete resident' });
    }
});

module.exports = router;
