# Housing Society ERP - Complete Setup Guide

## Overview
This is a complete Housing Society ERP system with role-based access for Admin, Accountant, and Resident users.

## Features
- **Authentication**: Secure login system with JWT tokens
- **Admin Dashboard**: Manage residents, billing, maintenance requests, and reports
- **Accountant Dashboard**: Generate invoices, track payments, financial reports
- **Resident Dashboard**: View invoices, make payments, submit maintenance requests
- **Responsive Design**: Works on desktop and mobile devices

## Technology Stack
- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Backend**: Node.js with Express
- **Database**: MySQL
- **Authentication**: JWT with bcrypt password hashing

## Installation Steps

### 1. Prerequisites
Ensure you have the following installed:
- Node.js (v14 or higher) - [Download here](https://nodejs.org/)
- MySQL (v8 or higher) - [Download here](https://dev.mysql.com/downloads/mysql/)
- A code editor (VS Code recommended)

### 2. Install Node.js Dependencies
Open terminal/PowerShell in the project directory and run:
```bash
npm install
```

### 3. Setup MySQL Database

#### Option A: Using MySQL Workbench (Recommended for beginners)
1. Open MySQL Workbench
2. Connect to your local MySQL server
3. Go to File → Open SQL Script
4. Navigate to `database/schema.sql` and open it
5. Click the lightning bolt icon to execute the script
6. Verify that the database `housing_society_erp` was created

#### Option B: Using Command Line
```bash
mysql -u root -p < database/schema.sql
```

### 4. Configure Environment Variables
1. The `.env` file is already created in the project root
2. Update the database credentials if needed:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=housing_society_erp
   DB_PORT=3306
   ```

### 5. Start the Server
```bash
npm start
```

You should see:
```
Server is running on http://localhost:3000
Access the application at: http://localhost:3000/index.html
```

### 6. Access the Application
Open your browser and go to: **http://localhost:3000/index.html**

## Default Login Credentials

### Admin Account
- **Username**: `admin`
- **Password**: `admin123`
- **Access**: Full system access, manage residents, view all data

### Accountant Account
- **Username**: `accountant`
- **Password**: `accountant123`
- **Access**: Generate invoices, manage payments, financial reports

### Resident Account
- **Username**: `resident1`
- **Password**: `resident123`
- **Access**: View personal invoices, make payments, submit maintenance requests

## System Features by Role

### Admin Features
- Dashboard with system statistics
- Manage residents (Add, Edit, Delete)
- View and manage all invoices
- View and close maintenance requests
- Generate payment and maintenance reports

### Accountant Features
- Dashboard with financial statistics
- Generate invoices for residents
- View all payment records
- Generate financial reports

### Resident Features
- Dashboard with personal statistics
- View personal invoices
- Make payments on invoices
- Submit maintenance requests
- View maintenance request history

## Project Structure
```
housing-society-erp/
├── public/                 # Frontend files
│   ├── index.html         # Login page
│   ├── admin.html         # Admin dashboard
│   ├── accountant.html    # Accountant dashboard
│   ├── resident.html      # Resident dashboard
│   ├── css/
│   │   └── style.css      # All styles
│   └── js/
│       ├── auth.js        # Login logic
│       ├── admin.js       # Admin functionality
│       ├── accountant.js  # Accountant functionality
│       └── resident.js    # Resident functionality
├── server/                # Backend files
│   ├── server.js          # Main server file
│   ├── config/
│   │   └── database.js    # Database connection
│   ├── middleware/
│   │   └── auth.js        # Authentication middleware
│   └── routes/            # API routes
│       ├── auth.js
│       ├── residents.js
│       ├── invoices.js
│       ├── payments.js
│       ├── maintenance.js
│       └── reports.js
├── database/
│   └── schema.sql         # Database schema
├── .env                   # Environment variables
├── package.json           # Node.js dependencies
└── README_SETUP.md        # This file
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Residents
- `GET /api/residents` - Get all residents
- `GET /api/residents/:id` - Get resident by ID
- `POST /api/residents` - Create resident (Admin only)
- `PUT /api/residents/:id` - Update resident (Admin only)
- `DELETE /api/residents/:id` - Delete resident (Admin only)

### Invoices
- `GET /api/invoices` - Get all invoices
- `GET /api/invoices/resident/:residentId` - Get resident invoices
- `POST /api/invoices` - Create invoice (Admin/Accountant)
- `PUT /api/invoices/:id` - Update invoice status

### Payments
- `GET /api/payments` - Get all payments
- `GET /api/payments/resident/:residentId` - Get resident payments
- `POST /api/payments` - Process payment

### Maintenance
- `GET /api/maintenance` - Get all maintenance requests
- `GET /api/maintenance/resident/:residentId` - Get resident requests
- `POST /api/maintenance` - Create maintenance request
- `PUT /api/maintenance/:id` - Update request status (Admin only)

### Reports
- `GET /api/reports/payments` - Payment report
- `GET /api/reports/maintenance` - Maintenance report

## Troubleshooting

### Error: Cannot connect to database
- Verify MySQL is running
- Check database credentials in `.env` file
- Ensure the database `housing_society_erp` exists

### Error: Port 3000 already in use
- Change the PORT in `.env` file to a different port (e.g., 3001)
- Update the API_URL in frontend JS files accordingly

### Error: Module not found
- Run `npm install` again to ensure all dependencies are installed

### Login fails with correct credentials
- Check browser console for errors
- Verify the server is running
- Check that the database has the users table with default accounts

## Database Schema

### Tables
1. **users** - System users with authentication
2. **residents** - Resident information
3. **invoices** - Billing invoices
4. **payments** - Payment records
5. **maintenance_requests** - Maintenance requests

## Development

### Adding New Residents
1. Login as Admin
2. Go to Residents section
3. Click "Add New Resident"
4. Fill in the form and save

### Generating Invoices
1. Login as Admin or Accountant
2. Go to Billing/Invoices section
3. Click "Generate Invoice"
4. Select resident, enter amount and due date
5. Submit

### Making Payments
1. Login as Resident
2. Go to My Invoices
3. Click "Pay" on a pending invoice
4. Select payment method and confirm

### Submitting Maintenance Requests
1. Login as Resident
2. Go to Maintenance section
3. Click "New Request"
4. Describe the issue and set priority
5. Submit

## Security Notes
- All passwords are hashed using bcrypt
- JWT tokens expire after 24 hours
- Role-based access control protects sensitive routes
- SQL injection protection through prepared statements

## Future Enhancements
- Email notifications for invoices and payments
- SMS alerts for maintenance updates
- Online payment gateway integration
- Document upload for maintenance requests
- Advanced reporting and analytics
- Mobile application

## Support
For issues or questions, please check:
1. This README file
2. Console logs in browser (F12)
3. Server terminal output for error messages

## License
This is a student project for SE-322 Software Design and Architecture course.
