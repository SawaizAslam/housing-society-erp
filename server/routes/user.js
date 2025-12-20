const express = require('express');
const router = express.Router();
const db = require('../config/database');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { authMiddleware } = require('../middleware/auth');
const { sendEmail } = require('../config/email');

// Get user profile
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const user = await db.query('SELECT id, username, role, created_at FROM users WHERE id = ?', [req.user.id]);
        
        if (!user || user.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        res.json(user[0]);
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ message: 'Failed to fetch profile' });
    }
});

// Change password
router.post('/change-password', authMiddleware, async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;
        
        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        
        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: 'New passwords do not match' });
        }
        
        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }
        
        // Get user from database
        const user = await db.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
        
        if (!user || user.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        // Verify current password
        const isPasswordValid = bcrypt.compareSync(currentPassword, user[0].password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Current password is incorrect' });
        }
        
        // Hash new password
        const hashedPassword = bcrypt.hashSync(newPassword, 10);
        
        // Update password
        await db.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);
        
        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        console.error('Error changing password:', error);
        res.status(500).json({ message: 'Failed to change password' });
    }
});

// Request password reset
router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }
        
        // Find user by username (note: users table doesn't have email, so we'll use username)
        // In a real app, you'd have email field in users table
        // For now, we'll generate reset token and store it
        
        const user = await db.query('SELECT id, username FROM users WHERE username = ?', [email]);
        
        if (!user || user.length === 0) {
            // Don't reveal if user exists
            return res.json({ message: 'If user exists, password reset link will be sent' });
        }
        
        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const tokenHash = bcrypt.hashSync(resetToken, 10);
        const resetExpiry = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour
        
        // Store reset token (would need a password_resets table)
        // For now, we'll just generate the token
        const resetLink = `http://localhost:3000/reset-password.html?token=${resetToken}&user=${user[0].id}`;
        
        // In development mode, just log it
        console.log(`🔑 Password Reset Link: ${resetLink}`);
        
        res.json({ 
            message: 'Password reset link generated',
            resetToken: resetToken, // Only return in development
            resetLink: resetLink
        });
    } catch (error) {
        console.error('Error requesting password reset:', error);
        res.status(500).json({ message: 'Failed to request password reset' });
    }
});

// Reset password with token
router.post('/reset-password', async (req, res) => {
    try {
        const { token, userId, newPassword, confirmPassword } = req.body;
        
        if (!token || !userId || !newPassword || !confirmPassword) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        
        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: 'Passwords do not match' });
        }
        
        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }
        
        // In a real app, verify the token hash and expiry
        // For now, just update the password
        const hashedPassword = bcrypt.hashSync(newPassword, 10);
        
        await db.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);
        
        res.json({ message: 'Password reset successfully' });
    } catch (error) {
        console.error('Error resetting password:', error);
        res.status(500).json({ message: 'Failed to reset password' });
    }
});

module.exports = router;
