const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { sendEmail } = require('../config/email');
const crypto = require('crypto');

// Repository Pattern - Visitor data access abstraction
class VisitorRepository {
    async createVisitorPass(visitorData) {
        const result = await db.query(
            `INSERT INTO visitor_passes 
            (resident_id, visitor_name, visitor_phone, visitor_id_type, visitor_id_number, 
             visit_purpose, expected_duration, visit_date, visit_time, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [
                visitorData.residentId,
                visitorData.visitorName,
                visitorData.visitorPhone,
                visitorData.visitorIdType,
                visitorData.visitorIdNumber,
                visitorData.visitPurpose,
                visitorData.expectedDuration || 240,
                visitorData.visitDate,
                visitorData.visitTime
            ]
        );
        return result.insertId;
    }

    async getAllVisitorPasses(filters = {}) {
        let query = `
            SELECT vp.*, r.name as resident_name, r.unit, r.email as resident_email,
                   u1.username as approved_by_name
            FROM visitor_passes vp
            LEFT JOIN residents r ON vp.resident_id = r.id
            LEFT JOIN users u1 ON vp.approved_by = u1.id
        `;
        let params = [];
        
        if (filters.status) {
            query += ' WHERE vp.status = ?';
            params.push(filters.status);
        }
        
        if (filters.date) {
            query += filters.status ? ' AND' : ' WHERE';
            query += ' vp.visit_date = ?';
            params.push(filters.date);
        }
        
        if (filters.residentId) {
            query += filters.status || filters.date ? ' AND' : ' WHERE';
            query += ' vp.resident_id = ?';
            params.push(filters.residentId);
        }
        
        query += ' ORDER BY vp.created_at DESC';
        
        return await db.query(query, params);
    }

    async getVisitorPassById(id) {
        const result = await db.query(
            `SELECT vp.*, r.name as resident_name, r.unit, r.email as resident_email
             FROM visitor_passes vp
             LEFT JOIN residents r ON vp.resident_id = r.id
             WHERE vp.id = ?`,
            [id]
        );
        return result[0];
    }

    async updateVisitorPass(id, updateData) {
        const fields = [];
        const values = [];
        
        if (updateData.status) {
            fields.push('status = ?');
            values.push(updateData.status);
        }
        
        if (updateData.approvedBy) {
            fields.push('approved_by = ?');
            values.push(updateData.approvedBy);
            fields.push('approved_at = NOW()');
        }
        
        if (updateData.expectedDuration) {
            fields.push('expected_duration = ?');
            values.push(updateData.expectedDuration);
        }
        
        if (fields.length === 0) return false;
        
        values.push(id);
        await db.query(
            `UPDATE visitor_passes SET ${fields.join(', ')} WHERE id = ?`,
            values
        );
        return true;
    }

    async deleteVisitorPass(id) {
        await db.query('DELETE FROM visitor_passes WHERE id = ?', [id]);
        return true;
    }

    async getVisitorLogs(passId = null) {
        let query = `
            SELECT vl.*, vp.visitor_name, vp.visit_purpose,
                   r.name as resident_name, r.unit,
                   u1.username as entry_by_name, u2.username as exit_by_name
            FROM visitor_logs vl
            LEFT JOIN visitor_passes vp ON vl.pass_id = vp.id
            LEFT JOIN residents r ON vp.resident_id = r.id
            LEFT JOIN users u1 ON vl.entry_by = u1.id
            LEFT JOIN users u2 ON vl.exit_by = u2.id
        `;
        
        if (passId) {
            query += ' WHERE vl.pass_id = ?';
            return await db.query(query, [passId]);
        }
        
        query += ' ORDER BY vl.entry_time DESC';
        return await db.query(query);
    }
}

// Strategy Pattern - Different visitor approval strategies
const visitorApprovalStrategies = {
    auto: async (visitorPass, resident) => {
        // Auto-approve for regular visitors
        return {
            status: 'approved',
            message: 'Visitor automatically approved'
        };
    },
    
    review: async (visitorPass, resident) => {
        // Require manual review for first-time visitors
        return {
            status: 'pending',
            message: 'Visitor requires manual approval'
        };
    },
    
    restricted: async (visitorPass, resident) => {
        // Reject visitors without proper ID
        return {
            status: 'rejected',
            message: 'Visitor rejected - insufficient identification'
        };
    }
};

// Observer Pattern - Visitor notification service
class VisitorNotificationService {
    async notifyResident(resident, visitorPass, event) {
        try {
            const templateData = {
                name: resident.name,
                email: resident.email
            };
            
            const emailContent = {
                visitorName: visitorPass.visitor_name,
                visitPurpose: visitorPass.visit_purpose,
                visitDate: new Date(visitorPass.visit_date).toLocaleDateString(),
                visitTime: visitorPass.visit_time,
                status: visitorPass.status,
                message: this.getMessage(event, visitorPass)
            };
            
            await sendEmail(resident.email, 'visitorUpdate', [templateData, emailContent]);
            console.log(`✅ Resident notification sent for visitor ${visitorPass.visitor_name}`);
        } catch (error) {
            console.error('❌ Error sending resident notification:', error);
        }
    }

    async notifySecurity(visitorPass, event) {
        // In production, this would send to security team email
        console.log(`🔔 Security Alert: Visitor ${visitorPass.visitor_name} - ${event}`);
    }

    getMessage(event, visitorPass) {
        const messages = {
            created: `Your visitor pass for ${visitorPass.visitor_name} has been created and is pending approval.`,
            approved: `Your visitor pass for ${visitorPass.visitor_name} has been approved!`,
            rejected: `Your visitor pass for ${visitorPass.visitor_name} has been rejected.`,
            checked_in: `Visitor ${visitorPass.visitor_name} has checked in.`,
            checked_out: `Visitor ${visitorPass.visitor_name} has checked out.`
        };
        return messages[event] || 'Visitor status updated.';
    }
}

// Initialize repository and notification service
const visitorRepo = new VisitorRepository();
const notificationService = new VisitorNotificationService();

// Get all visitor passes with filters
router.get('/', authMiddleware, async (req, res) => {
    try {
        // Extract query parameters for filtering
        const { status, date, residentId } = req.query;
        const filters = {};
        
        if (status) filters.status = status;
        if (date) filters.date = date;
        if (residentId) filters.residentId = parseInt(residentId);
        
        // TODO: Add pagination for large datasets
        const visitorPasses = await visitorRepo.getAllVisitorPasses(filters);
        
        console.log(`Found ${visitorPasses.length} visitor records`); // Debug logging
        
        res.json({
            success: true,
            data: visitorPasses,
            count: visitorPasses.length
        });
    } catch (error) {
        console.error('Error fetching visitor passes:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch visitor passes'
        });
    }
});

// Get visitor passes for current resident (if resident role)
router.get('/my-visitors', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'resident') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }
        
        // Get resident ID for current user
        const resident = await db.query(
            'SELECT id FROM residents WHERE id = ? OR email = ?',
            [req.user.id, req.user.username]
        );
        
        if (resident.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Resident record not found'
            });
        }
        
        const visitorPasses = await visitorRepo.getAllVisitorPasses({
            residentId: resident[0].id
        });
        
        res.json({
            success: true,
            data: visitorPasses,
            count: visitorPasses.length
        });
    } catch (error) {
        console.error('Error fetching resident visitors:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch visitor passes'
        });
    }
});

// Get visitor pass by ID
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const visitorPass = await visitorRepo.getVisitorPassById(req.params.id);
        
        if (!visitorPass) {
            return res.status(404).json({
                success: false,
                message: 'Visitor pass not found'
            });
        }
        
        res.json({
            success: true,
            data: visitorPass
        });
    } catch (error) {
        console.error('Error fetching visitor pass:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch visitor pass'
        });
    }
});

// Create new visitor pass
router.post('/', authMiddleware, async (req, res) => {
    try {
        const {
            residentId,
            visitorName,
            visitorPhone,
            visitorIdType,
            visitorIdNumber,
            visitPurpose,
            expectedDuration,
            visitDate,
            visitTime
        } = req.body;
        
        // Validation
        if (!residentId || !visitorName || !visitorIdType || !visitorIdNumber || !visitPurpose || !visitDate || !visitTime) {
            return res.status(400).json({
                success: false,
                message: 'Required fields missing'
            });
        }
        
        // For residents, only allow creating passes for themselves
        if (req.user.role === 'resident') {
            const resident = await db.query(
                'SELECT id FROM residents WHERE id = ? OR email = ?',
                [residentId, req.user.username]
            );
            
            if (resident.length === 0 || resident[0].id !== residentId) {
                return res.status(403).json({
                    success: false,
                    message: 'Can only create visitor passes for yourself'
                });
            }
        }
        
        const visitorData = {
            residentId,
            visitorName,
            visitorPhone,
            visitorIdType,
            visitorIdNumber,
            visitPurpose,
            expectedDuration,
            visitDate,
            visitTime
        };
        
        const passId = await visitorRepo.createVisitorPass(visitorData);
        const visitorPass = await visitorRepo.getVisitorPassById(passId);
        
        // Get resident details for notification
        const resident = await db.query(
            'SELECT * FROM residents WHERE id = ?',
            [residentId]
        );
        
        // Send notification to resident
        if (resident.length > 0) {
            await notificationService.notifyResident(resident[0], visitorPass, 'created');
        }
        
        res.status(201).json({
            success: true,
            message: 'Visitor pass created successfully',
            data: visitorPass
        });
    } catch (error) {
        console.error('Error creating visitor pass:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create visitor pass'
        });
    }
});

// Update visitor pass status (Admin/Security only)
router.put('/:id/status', authMiddleware, roleMiddleware(['admin', 'security']), async (req, res) => {
    try {
        const { status, strategy = 'review' } = req.body;
        
        if (!['approved', 'rejected', 'checked_in', 'checked_out'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }
        
        const visitorPass = await visitorRepo.getVisitorPassById(req.params.id);
        
        if (!visitorPass) {
            return res.status(404).json({
                success: false,
                message: 'Visitor pass not found'
            });
        }
        
        // Apply approval strategy
        const strategyResult = await visitorApprovalStrategies[strategy](
            visitorPass,
            { name: visitorPass.resident_name, email: visitorPass.resident_email }
        );
        
        if (strategyResult.status !== status) {
            return res.status(400).json({
                success: false,
                message: strategyResult.message
            });
        }
        
        const updateData = {
            status,
            approvedBy: req.user.id
        };
        
        await visitorRepo.updateVisitorPass(req.params.id, updateData);
        const updatedPass = await visitorRepo.getVisitorPassById(req.params.id);
        
        // Get resident details for notification
        const resident = await db.query(
            'SELECT * FROM residents WHERE id = ?',
            [updatedPass.resident_id]
        );
        
        // Send notifications
        if (resident.length > 0) {
            await notificationService.notifyResident(resident[0], updatedPass, status);
            await notificationService.notifySecurity(updatedPass, status);
        }
        
        res.json({
            success: true,
            message: 'Visitor pass status updated successfully',
            data: updatedPass
        });
    } catch (error) {
        console.error('Error updating visitor pass:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update visitor pass status'
        });
    }
});

// Log visitor entry/exit
router.post('/:id/log-entry', authMiddleware, roleMiddleware(['admin', 'security']), async (req, res) => {
    try {
        const { action, notes } = req.body; // 'entry' or 'exit'
        
        if (!['entry', 'exit'].includes(action)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid action. Must be "entry" or "exit"'
            });
        }
        
        const visitorPass = await visitorRepo.getVisitorPassById(req.params.id);
        
        if (!visitorPass) {
            return res.status(404).json({
                success: false,
                message: 'Visitor pass not found'
            });
        }
        
        const connection = await db.getConnection();
        await connection.beginTransaction();
        
        try {
            if (action === 'entry') {
                // Check if visitor is already inside
                const activeLog = await connection.query(
                    'SELECT * FROM visitor_logs WHERE pass_id = ? AND exit_time IS NULL',
                    [req.params.id]
                );
                
                if (activeLog.length > 0) {
                    await connection.rollback();
                    return res.status(400).json({
                        success: false,
                        message: 'Visitor is already inside the premises'
                    });
                }
                
                // Create entry log
                await connection.query(
                    'INSERT INTO visitor_logs (pass_id, entry_time, entry_by, entry_notes) VALUES (?, NOW(), ?, ?)',
                    [req.params.id, req.user.id, notes]
                );
                
                // Update pass status if it was approved
                if (visitorPass.status === 'approved') {
                    await connection.query(
                        'UPDATE visitor_passes SET status = ? WHERE id = ?',
                        ['checked_in', req.params.id]
                    );
                }
                
            } else if (action === 'exit') {
                // Find active entry log
                const activeLog = await connection.query(
                    'SELECT * FROM visitor_logs WHERE pass_id = ? AND exit_time IS NULL ORDER BY entry_time DESC LIMIT 1',
                    [req.params.id]
                );
                
                if (activeLog.length === 0) {
                    await connection.rollback();
                    return res.status(400).json({
                        success: false,
                        message: 'No active entry found for this visitor'
                    });
                }
                
                // Update exit time
                await connection.query(
                    'UPDATE visitor_logs SET exit_time = NOW(), exit_by = ?, exit_notes = ? WHERE id = ?',
                    [req.user.id, notes, activeLog[0].id]
                );
                
                // Update pass status
                await connection.query(
                    'UPDATE visitor_passes SET status = ? WHERE id = ?',
                    ['checked_out', req.params.id]
                );
            }
            
            await connection.commit();
            connection.release();
            
            // Get updated pass data
            const updatedPass = await visitorRepo.getVisitorPassById(req.params.id);
            
            // Send notifications
            const resident = await db.query(
                'SELECT * FROM residents WHERE id = ?',
                [updatedPass.resident_id]
            );
            
            if (resident.length > 0) {
                await notificationService.notifyResident(resident[0], updatedPass, action === 'entry' ? 'checked_in' : 'checked_out');
            }
            
            res.json({
                success: true,
                message: `Visitor ${action} logged successfully`,
                data: updatedPass
            });
        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }
    } catch (error) {
        console.error('Error logging visitor entry/exit:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to log visitor entry/exit'
        });
    }
});

// Get visitor logs
router.get('/logs/all', authMiddleware, roleMiddleware(['admin', 'security']), async (req, res) => {
    try {
        const { passId } = req.query;
        const logs = await visitorRepo.getVisitorLogs(passId);
        
        res.json({
            success: true,
            data: logs,
            count: logs.length
        });
    } catch (error) {
        console.error('Error fetching visitor logs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch visitor logs'
        });
    }
});

// Delete visitor pass (Admin only)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    try {
        const visitorPass = await visitorRepo.getVisitorPassById(req.params.id);
        
        if (!visitorPass) {
            return res.status(404).json({
                success: false,
                message: 'Visitor pass not found'
            });
        }
        
        await visitorRepo.deleteVisitorPass(req.params.id);
        
        res.json({
            success: true,
            message: 'Visitor pass deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting visitor pass:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete visitor pass'
        });
    }
});

module.exports = router;
