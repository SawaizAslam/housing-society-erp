# 🚀 Complete AI-Powered Visitor Management System

A complete AI-Powered Enterprise Resource Planning system for managing housing societies with advanced visitor management and role-based access control.

## 📋 Quick Start

### 1️⃣ Install Dependencies
```bash
npm install
```

### 2️⃣ Setup Database
- Install MySQL if you haven't already
- Run the SQL script in `database/schema.sql` using MySQL Workbench or command line:
```bash
mysql -u root -p < database/schema.sql
```

### 3️⃣ Configure Database Connection
Edit `.env` file with your MySQL credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=housing_society_erp
```

### 4️⃣ Start the Server

**Windows:**
```bash
# Using batch file
start.bat

# Or using PowerShell
.\start.ps1

# Or using npm
npm start
```

### 5️⃣ Access the Application
Open your browser and navigate to: **http://localhost:3000/index.html**

## 🔑 Default Login Credentials

| Role | Username | Password |
|------|----------|----------|
| **Admin** | admin | admin123 |
| **Accountant** | accountant | accountant123 |
| **Resident** | resident1 | resident123 |

## ✨ Features

### 👨‍💼 Admin Dashboard
- ✅ Complete system overview with statistics
- ✅ Manage residents (Add, Edit, Delete)
- ✅ View and manage all invoices
- ✅ Handle maintenance requests
- ✅ Generate comprehensive reports

### 💰 Accountant Dashboard
- ✅ Financial overview and statistics
- ✅ Generate invoices for residents
- ✅ Track all payment records
- ✅ Generate financial reports

### 🏠 Resident Dashboard
- ✅ Personal statistics overview
- ✅ View invoices and payment history
- ✅ Make payments on invoices
- ✅ Submit maintenance requests
- ✅ Track maintenance request status

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Security**: bcrypt

## 📁 Project Structure

```
housing-society-erp/
├── public/                     # Frontend files
│   ├── index.html             # Login page
│   ├── admin.html             # Admin dashboard
│   ├── accountant.html        # Accountant dashboard
│   ├── resident.html          # Resident dashboard
│   ├── css/
│   │   └── style.css          # Styles
│   └── js/
│       ├── auth.js            # Authentication
│       ├── admin.js           # Admin functionality
│       ├── accountant.js      # Accountant functionality
│       └── resident.js        # Resident functionality
├── server/                     # Backend files
│   ├── server.js              # Main server
│   ├── config/
│   │   └── database.js        # Database singleton
│   ├── middleware/
│   │   └── auth.js            # Auth middleware
│   └── routes/                # API routes
│       ├── auth.js
│       ├── residents.js
│       ├── invoices.js
│       ├── payments.js
│       ├── maintenance.js
│       ├── reports.js
│       ├── visitors.js
│       ├── ai-visitors.js
│       ├── export.js
│       ├── recurring.js
│       └── user.js
├── database/
│   └── schema.sql             # Database schema
├── .env                        # Environment config
├── package.json               # Dependencies
├── start.bat                  # Windows batch starter
├── start.ps1                  # PowerShell starter
└── SETUP_GUIDE.md            # Detailed setup guide

```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Residents Management
- `GET /api/residents` - Get all residents
- `GET /api/residents/:id` - Get specific resident
- `POST /api/residents` - Create new resident (Admin only)
- `PUT /api/residents/:id` - Update resident (Admin only)
- `DELETE /api/residents/:id` - Delete resident (Admin only)

### Invoice Management
- `GET /api/invoices` - Get all invoices
- `GET /api/invoices/resident/:residentId` - Get resident's invoices
- `POST /api/invoices` - Create invoice (Admin/Accountant)
- `PUT /api/invoices/:id` - Update invoice status

### Payment Processing
- `GET /api/payments` - Get all payments
- `GET /api/payments/resident/:residentId` - Get resident's payments
- `POST /api/payments` - Process payment

### Maintenance Requests
- `GET /api/maintenance` - Get all requests
- `GET /api/maintenance/resident/:residentId` - Get resident's requests
- `POST /api/maintenance` - Create request
- `PUT /api/maintenance/:id` - Update status (Admin only)

### Reports
- `GET /api/reports/payments` - Payment summary report
- `GET /api/reports/maintenance` - Maintenance report

## 🗄️ Database Schema

The system uses 8 main tables:

1. **users** - System authentication
2. **residents** - Resident information
3. **invoices** - Billing and invoices
4. **payments** - Payment records
5. **maintenance_requests** - Maintenance tracking
6. **visitor_passes** - Visitor pass management
7. **visitor_logs** - Visitor entry/exit tracking
8. **visitor_access_areas** - Access control areas

## 🔒 Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token-based authentication
- ✅ Role-based access control
- ✅ SQL injection protection
- ✅ Secure HTTP headers

## 📱 Responsive Design

The application is fully responsive and works on:
- 💻 Desktop computers
- 📱 Tablets
- 📱 Mobile phones

## 🚀 Usage Guide

### For Administrators

**Adding a Resident:**
1. Login as admin
2. Navigate to "Residents" section
3. Click "Add New Resident"
4. Fill in resident details
5. Submit

**Managing Maintenance:**
1. View all requests in "Maintenance" section
2. Click "Close" to mark as resolved

### For Accountants

**Generating Invoices:**
1. Login as accountant
2. Go to "Invoices" section
3. Click "Generate Invoice"
4. Select resident and enter details
5. Submit

### For Residents

**Making Payments:**
1. Login as resident
2. Go to "My Invoices"
3. Click "Pay" on pending invoice
4. Select payment method
5. Confirm payment

**Submitting Maintenance Requests:**
1. Go to "Maintenance" section
2. Click "New Request"
3. Describe the issue
4. Set priority level
5. Submit

## 🐛 Troubleshooting

### Server won't start
- Ensure all dependencies are installed: `npm install`
- Check if port 3000 is available
- Verify MySQL is running

### Database connection fails
- Check MySQL service is running
- Verify credentials in `.env` file
- Ensure database was created from schema.sql

### Login fails
- Verify users table has default accounts
- Check browser console for errors
- Ensure server is running

## 📚 Design Patterns Used

Based on Assignment 2 and 3 documentation:

- **Repository Pattern** - Data access layer abstraction
- **Singleton Pattern** - Database connection management
- **Facade Pattern** - Manager classes simplify complex operations
- **Factory Method** - Report generation
- **Strategy Pattern** - Notification services
- **Observer Pattern** - Event handling for status changes

## 🏗️ Architecture

**Layered Architecture (N-Tier):**
- **Presentation Layer** - HTML/CSS/JS frontend
- **Business Logic Layer** - Express routes and services
- **Data Access Layer** - Database repositories
- **Database Layer** - MySQL storage

## 📖 Additional Documentation

- **SETUP_GUIDE.md** - Comprehensive setup instructions
- **database/schema.sql** - Complete database structure
- **Assignment documents** - Design and architecture details

## 👥 Project Team

- Abdul Hakeem Lashari (2023007)
- Muhammad Sawaiz Aslam (2023505)

**Course**: SE-322 Software Design and Architecture  
**Instructor**: Engr Said Nabi

## 🎯 Future Enhancements

- [ ] Email notification system
- [ ] SMS alerts
- [ ] Online payment gateway integration
- [ ] Document upload for maintenance
- [ ] Advanced analytics dashboard
- [ ] Mobile application (React Native/Flutter)
- [ ] Visitor management system
- [ ] Vehicle tracking
- [ ] Vendor management
- [ ] Procurement module

## 📄 License

This is an educational project developed for SE-322 course.

---

**Need Help?** Check the SETUP_GUIDE.md for detailed instructions or review server logs for error messages.
# Added Payment History Data
