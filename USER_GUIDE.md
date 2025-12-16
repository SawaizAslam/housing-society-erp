# 🎯 Housing Society ERP - User Guide

## Table of Contents
1. [Getting Started](#getting-started)
2. [Admin Guide](#admin-guide)
3. [Accountant Guide](#accountant-guide)
4. [Resident Guide](#resident-guide)

---

## Getting Started

### Installation & Setup

1. **Install Node.js and MySQL**
   - Download Node.js from: https://nodejs.org/
   - Download MySQL from: https://dev.mysql.com/downloads/

2. **Setup the Project**
   ```bash
   # Install dependencies
   npm install
   
   # Setup database (run the schema.sql file in MySQL)
   mysql -u root -p < database/schema.sql
   
   # Configure .env file with your database credentials
   ```

3. **Start the Application**
   ```bash
   # Option 1: Using npm
   npm start
   
   # Option 2: Using batch file (Windows)
   start.bat
   
   # Option 3: Using PowerShell (Windows)
   .\start.ps1
   ```

4. **Access the System**
   - Open browser and go to: http://localhost:3000/index.html
   - Use the default credentials to login

---

## Admin Guide

### 🔑 Login Credentials
- **Username**: admin
- **Password**: admin123

### Dashboard Overview
The admin dashboard shows:
- Total number of residents
- Pending payments count
- Open maintenance requests
- Monthly revenue

### Managing Residents

#### Adding a New Resident
1. Click on "Residents" in the sidebar
2. Click the "Add New Resident" button
3. Fill in the form:
   - Name
   - Unit Number
   - Email
   - Phone Number
4. Click "Save"

#### Editing a Resident
1. Go to "Residents" section
2. Find the resident in the table
3. Click "Edit" button
4. Update the information
5. Click "Save"

#### Deleting a Resident
1. Go to "Residents" section
2. Find the resident in the table
3. Click "Delete" button
4. Confirm the deletion

### Managing Billing

#### Viewing All Invoices
1. Click on "Billing" in the sidebar
2. View all invoices with:
   - Invoice number
   - Resident name
   - Amount
   - Due date
   - Status (Pending/Paid/Overdue)

#### Generating Invoices
1. Go to "Billing" section
2. Click "Generate Invoice"
3. Select resident from dropdown
4. Enter amount and due date
5. Add optional description
6. Click "Generate"

### Managing Maintenance Requests

#### Viewing Requests
1. Click on "Maintenance" in the sidebar
2. See all requests with:
   - Request number
   - Resident name
   - Issue description
   - Priority (Low/Medium/High)
   - Status (Open/Closed)

#### Closing a Request
1. Go to "Maintenance" section
2. Find the open request
3. Click "Close" button
4. Confirm the action

### Generating Reports

#### Payment Report
1. Click on "Reports" in the sidebar
2. Click "Payment Report" button
3. View summary of all payments

#### Maintenance Report
1. Go to "Reports" section
2. Click "Maintenance Report" button
3. View summary of maintenance activities

---

## Accountant Guide

### 🔑 Login Credentials
- **Username**: accountant
- **Password**: accountant123

### Dashboard Overview
The accountant dashboard displays:
- Total invoices count
- Amount collected this month
- Pending amount to be collected

### Invoice Management

#### Generating Monthly Invoices
1. Click on "Invoices" in the sidebar
2. Click "Generate Invoice" button
3. Select the resident
4. Enter the invoice details:
   - Amount (e.g., 500.00 for monthly maintenance)
   - Due date
   - Description (e.g., "Monthly Maintenance Fee - January 2025")
5. Click "Generate"

#### Viewing All Invoices
1. Go to "Invoices" section
2. View table with all invoices
3. Filter by status if needed:
   - Pending (yellow badge)
   - Paid (green badge)
   - Overdue (red badge)

### Payment Tracking

#### Viewing Payment Records
1. Click on "Payments" in the sidebar
2. See all payments with:
   - Payment ID
   - Invoice number
   - Resident name
   - Amount paid
   - Payment date
   - Payment method

### Financial Reports

#### Generating Payment Report
1. Click on "Reports" in the sidebar
2. Click "Payment Report" button
3. View:
   - Total number of payments
   - Total amount collected
   - Amount collected this month

#### Generating Revenue Report
1. Go to "Reports" section
2. Click "Revenue Report" button
3. Analyze financial data

---

## Resident Guide

### 🔑 Login Credentials
- **Username**: resident1
- **Password**: resident123

### Dashboard Overview
Your personal dashboard shows:
- Number of pending invoices
- Total amount due
- Number of open maintenance requests

### Viewing Invoices

#### Checking Your Invoices
1. Click on "My Invoices" in the sidebar
2. View all your invoices with:
   - Invoice number
   - Amount
   - Due date
   - Status

#### Making a Payment
1. Go to "My Invoices" section
2. Find a pending invoice
3. Click the "Pay" button
4. Select payment method:
   - Cash
   - Bank Transfer
   - Check
5. Click "Pay Now"
6. Payment confirmation will appear

### Payment History

#### Viewing Past Payments
1. Click on "Payment History" in the sidebar
2. See all your payments:
   - Payment ID
   - Invoice number
   - Amount paid
   - Payment date
   - Payment method

### Maintenance Requests

#### Submitting a New Request
1. Click on "Maintenance" in the sidebar
2. Click "New Request" button
3. Fill in the form:
   - Issue Description (e.g., "Leaking faucet in kitchen")
   - Priority Level:
     - Low: Can wait
     - Medium: Needs attention soon
     - High: Urgent
4. Click "Submit Request"
5. Confirmation message will appear

#### Tracking Your Requests
1. Go to "Maintenance" section
2. View all your requests with:
   - Request number
   - Issue description
   - Priority
   - Status (Open/Closed)
   - Submission date

---

## Common Tasks

### How to Change Password
*Feature to be implemented in future version*

### How to Update Contact Information
Contact the admin to update your:
- Email address
- Phone number
- Unit information

### Payment Methods Explained

**Cash Payment:**
- Pay directly at the office
- System records the transaction
- Get receipt from accountant

**Bank Transfer:**
- Transfer to society's bank account
- Reference your invoice number
- Submit transfer receipt

**Check Payment:**
- Write check to housing society
- Reference invoice number
- Submit to accountant

### Maintenance Request Priority Guide

**High Priority:**
- Water leaks
- Electrical issues
- Security concerns
- Structural problems

**Medium Priority:**
- Appliance repairs
- Door/window issues
- Plumbing (non-emergency)

**Low Priority:**
- Cosmetic repairs
- Light bulb replacements
- Minor improvements

---

## Troubleshooting

### Can't Login
- Verify username and password
- Check caps lock is off
- Ensure correct role is selected
- Contact admin if problem persists

### Payment Not Showing
- Refresh the page
- Check "Payment History" section
- Contact accountant if payment was made

### Maintenance Request Not Visible
- Refresh the page
- Check if you're in the right section
- Contact admin if issue persists

---

## Contact & Support

For technical issues:
- Check the README.md file
- Review SETUP_GUIDE.md
- Contact system administrator

For billing questions:
- Contact the accountant
- Check your invoice details
- Review payment history

For maintenance issues:
- Submit a maintenance request
- Check request status regularly
- Contact admin for urgent issues

---

## Tips & Best Practices

### For Admins
✅ Regularly review pending invoices
✅ Close completed maintenance requests promptly
✅ Keep resident information up to date
✅ Generate monthly reports for records

### For Accountants
✅ Generate invoices before due dates
✅ Track payment collection rates
✅ Follow up on overdue invoices
✅ Keep accurate financial records

### For Residents
✅ Pay invoices before due date
✅ Check invoices regularly
✅ Provide clear descriptions for maintenance requests
✅ Update contact information with admin

---

## System Status Indicators

### Invoice Status
- 🟡 **Pending** - Not yet paid
- 🟢 **Paid** - Payment received
- 🔴 **Overdue** - Past due date

### Maintenance Status
- 🔵 **Open** - Being processed
- 🟢 **Closed** - Completed

### Priority Levels
- 🔴 **High** - Urgent attention needed
- 🟡 **Medium** - Normal processing
- 🟢 **Low** - When time permits

---

**Last Updated**: December 2025  
**Version**: 1.0.0  
**System**: Housing Society ERP
