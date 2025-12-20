const nodemailer = require('nodemailer');

// Configure email transporter
// Using test credentials - in production, use real SMTP server
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'localhost',
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    } : undefined,
    // For development/testing - use Ethereal Email (fake SMTP service)
    auth: {
        user: 'test@example.com',
        pass: 'test123'
    }
});

// Email templates
const emailTemplates = {
    invoiceCreated: (resident, invoice) => ({
        subject: `Invoice #${invoice.id} - Housing Society`,
        html: `
            <h2>Invoice Created</h2>
            <p>Dear ${resident.name},</p>
            <p>A new invoice has been created for you:</p>
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Invoice #:</strong> ${invoice.id}</p>
                <p><strong>Amount:</strong> $${parseFloat(invoice.amount).toFixed(2)}</p>
                <p><strong>Due Date:</strong> ${new Date(invoice.due_date).toLocaleDateString()}</p>
                <p><strong>Description:</strong> ${invoice.description || 'Monthly maintenance fee'}</p>
            </div>
            <p>Please pay by the due date to avoid late fees.</p>
            <p>Thank you!</p>
        `
    }),

    paymentConfirmation: (resident, payment) => ({
        subject: `Payment Confirmation - Housing Society`,
        html: `
            <h2>Payment Received</h2>
            <p>Dear ${resident.name},</p>
            <p>We have received your payment. Here are the details:</p>
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Payment Date:</strong> ${new Date().toLocaleDateString()}</p>
                <p><strong>Amount:</strong> $${parseFloat(payment.amount).toFixed(2)}</p>
                <p><strong>Method:</strong> ${payment.payment_method}</p>
                <p><strong>Invoice #:</strong> ${payment.invoice_id}</p>
            </div>
            <p>Your payment has been recorded and your account has been updated.</p>
            <p>Thank you for your prompt payment!</p>
        `
    }),

    maintenanceCreated: (resident, request) => ({
        subject: `Maintenance Request #${request.id} Received`,
        html: `
            <h2>Maintenance Request Received</h2>
            <p>Dear ${resident.name},</p>
            <p>We have received your maintenance request:</p>
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Request #:</strong> ${request.id}</p>
                <p><strong>Issue:</strong> ${request.issue}</p>
                <p><strong>Priority:</strong> <strong style="color: 
                    ${request.priority === 'high' ? '#dc3545' : request.priority === 'medium' ? '#ffc107' : '#28a745'}">
                    ${request.priority}</strong></p>
            </div>
            <p>We will process your request shortly. You will be notified when our team arrives.</p>
            <p>Thank you for contacting us!</p>
        `
    }),

    overduePayment: (resident, invoice) => ({
        subject: `Payment Reminder - Overdue Invoice #${invoice.id}`,
        html: `
            <h2>Payment Reminder</h2>
            <p>Dear ${resident.name},</p>
            <p>This is a friendly reminder that your invoice is now overdue:</p>
            <div style="background-color: #fff3cd; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #ffc107;">
                <p><strong>Invoice #:</strong> ${invoice.id}</p>
                <p><strong>Amount:</strong> $${parseFloat(invoice.amount).toFixed(2)}</p>
                <p><strong>Original Due Date:</strong> ${new Date(invoice.due_date).toLocaleDateString()}</p>
                <p><strong>Status:</strong> Overdue</p>
            </div>
            <p>Please make payment as soon as possible to avoid additional late fees.</p>
            <p>Thank you!</p>
        `
    })
};

// Send email function
async function sendEmail(to, templateName, data) {
    try {
        const template = emailTemplates[templateName];
        if (!template) {
            throw new Error(`Email template "${templateName}" not found`);
        }

        const emailContent = template(...data);
        
        const mailOptions = {
            from: process.env.EMAIL_FROM || 'noreply@housing-society-erp.com',
            to: to,
            ...emailContent
        };

        // In development, log instead of sending
        if (process.env.NODE_ENV === 'development' || process.env.SKIP_EMAIL === 'true') {
            console.log('📧 Email would be sent:', mailOptions);
            return { success: true, message: 'Email logged (development mode)' };
        }

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Email sent:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('❌ Email error:', error);
        return { success: false, error: error.message };
    }
}

module.exports = {
    sendEmail,
    emailTemplates,
    transporter
};
