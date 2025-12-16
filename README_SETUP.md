# Housing Society ERP - Setup Instructions

## Prerequisites
- Node.js (v14 or higher)
- MySQL (v8 or higher)

## Setup Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Database Setup**
   - Create a MySQL database named `housing_society_erp`
   - Run the SQL script in `database/schema.sql`

3. **Environment Configuration**
   - Copy `.env.example` to `.env`
   - Update database credentials in `.env`

4. **Run the Application**
   ```bash
   npm start
   ```

5. **Access the Application**
   - Open your browser and navigate to: `http://localhost:3000`

## Default Login Credentials

### Admin
- Username: `admin`
- Password: `admin123`

### Accountant
- Username: `accountant`
- Password: `accountant123`

### Resident (Sample)
- Username: `resident1`
- Password: `resident123`
