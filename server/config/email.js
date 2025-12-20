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
    }),

    // Visitor Management Email Templates
    visitorUpdate: (resident, visitorData) => ({
        subject: `Visitor Pass Update - ${resident.name}`,
        html: `
            <h2>Visitor Pass Status Update</h2>
            <p>Dear ${resident.name},</p>
            <p>${visitorData.message}</p>
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #007bff;">
                <h3>Visitor Details:</h3>
                <p><strong>Visitor Name:</strong> ${visitorData.visitorName}</p>
                <p><strong>Purpose:</strong> ${visitorData.visitPurpose}</p>
                <p><strong>Date:</strong> ${visitorData.visitDate}</p>
                <p><strong>Time:</strong> ${visitorData.visitTime}</p>
                <p><strong>Status:</strong> <strong style="color: 
                    ${visitorData.status === 'approved' ? '#28a745' : 
                      visitorData.status === 'rejected' ? '#dc3545' : 
                      visitorData.status === 'pending' ? '#ffc107' : '#6c757d'}">
                    ${visitorData.status.charAt(0).toUpperCase() + visitorData.status.slice(1)}
                </strong></p>
            </div>
            <p>If you have any questions, please contact the society office.</p>
            <p>Thank you!</p>
        `
    }),

    visitorArrival: (resident, visitorData) => ({
        subject: `Visitor Arrival Alert - ${resident.name}`,
        html: `
            <h2>Visitor Has Arrived</h2>
            <p>Dear ${resident.name},</p>
            <p>Your visitor has arrived at the society premises:</p>
            <div style="background-color: #d4edda; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #28a745;">
                <h3>Visitor Information:</h3>
                <p><strong>Visitor Name:</strong> ${visitorData.visitorName}</p>
                <p><strong>Arrival Time:</strong> ${visitorData.arrivalTime}</p>
                <p><strong>Purpose:</strong> ${visitorData.visitPurpose}</p>
            </div>
            <p>Please proceed to the main gate to receive your visitor.</p>
            <p>Thank you!</p>
        `
    }),

    visitorDeparture: (resident, visitorData) => ({
        subject: `Visitor Departure - ${resident.name}`,
        html: `
            <h2>Visitor Departure Confirmation</h2>
            <p>Dear ${resident.name},</p>
            <p>Your visitor has safely exited the society premises:</p>
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #6c757d;">
                <h3>Departure Details:</h3>
                <p><strong>Visitor Name:</strong> ${visitorData.visitorName}</p>
                <p><strong>Departure Time:</strong> ${visitorData.departureTime}</p>
                <p><strong>Duration:</strong> ${visitorData.duration}</p>
            </div>
            <p>Thank you for visiting us!</p>
        `
    }),

    visitorApprovalRequest: (admin, visitorData) => ({
        subject: `New Visitor Pass Approval Required`,
        html: `
            <h2>Visitor Pass Approval Required</h2>
            <p>Dear ${admin},</p>
            <p>A new visitor pass requires your approval:</p>
            <div style="background-color: #fff3cd; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #ffc107;">
                <h3>Visitor Information:</h3>
                <p><strong>Resident:</strong> ${visitorData.residentName} (Unit: ${visitorData.unit})</p>
                <p><strong>Visitor Name:</strong> ${visitorData.visitorName}</p>
                <p><strong>Visit Date:</strong> ${visitorData.visitDate}</p>
                <p><strong>Visit Time:</strong> ${visitorData.visitTime}</p>
                <p><strong>Purpose:</strong> ${visitorData.visitPurpose}</p>
                <p><strong>ID Type:</strong> ${visitorData.visitorIdType}</p>
            </div>
            <p>Please review and approve this visitor pass in the admin dashboard.</p>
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
