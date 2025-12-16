# 🚀 QUICK START - 5 Simple Steps

## ⚡ Get Your Housing Society ERP Running in 5 Minutes

---

## Step 1️⃣: Install MySQL (if not already installed)

**Download MySQL:**
- Go to: https://dev.mysql.com/downloads/mysql/
- Download MySQL Community Server
- Install with default settings
- **Remember your root password!**

---

## Step 2️⃣: Create the Database

**Option A - Using MySQL Workbench (Easiest):**
1. Open MySQL Workbench
2. Connect to Local instance (root)
3. Click "File" → "Open SQL Script"
4. Navigate to your project folder
5. Open: `database/schema.sql`
6. Click the ⚡ (lightning bolt) icon to execute
7. Done! Database is ready

**Option B - Using Command Line:**
```bash
mysql -u root -p
# Enter your password when prompted
```
Then paste this:
```sql
source C:/Users/786/Downloads/SDA project/database/schema.sql
```

---

## Step 3️⃣: Configure Database Connection

1. Open the `.env` file in your project folder
2. Update the password line:
```
DB_PASSWORD=your_actual_mysql_password
```
3. Save the file

**Full .env file should look like:**
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=housing_society_erp
DB_PORT=3306

JWT_SECRET=housing_society_erp_secret_key_2025
PORT=3000
```

---

## Step 4️⃣: Install Dependencies

Open PowerShell or Command Prompt in the project folder and run:

```bash
npm install
```

**Wait for it to complete** (takes about 30 seconds)

---

## Step 5️⃣: Start the Server

**Option A - Double-click:**
- Double-click `start.bat` file

**Option B - Command line:**
```bash
npm start
```

**You should see:**
```
Server is running on http://localhost:3000
Access the application at: http://localhost:3000/index.html
```

---

## 🎉 You're Done! Open the App

**In your browser, go to:**
```
http://localhost:3000/index.html
```

---

## 🔑 Login Credentials

### Try Each Role:

**👨‍💼 Admin (Full Access)**
```
Username: admin
Password: admin123
Role: Administrator
```

**💰 Accountant (Billing & Payments)**
```
Username: accountant
Password: accountant123
Role: Accountant
```

**🏠 Resident (Personal Dashboard)**
```
Username: resident1
Password: resident123
Role: Resident
```

---

## ❓ Troubleshooting

### ❌ "Cannot connect to database"
**Fix:**
1. Make sure MySQL is running
2. Check your password in `.env`
3. Verify database was created (check MySQL Workbench)

### ❌ "Port 3000 already in use"
**Fix:**
1. Open `.env` file
2. Change `PORT=3000` to `PORT=3001`
3. Access at: http://localhost:3001/index.html

### ❌ "npm: command not found"
**Fix:**
- Install Node.js from: https://nodejs.org/
- Restart your terminal after installation

### ❌ Login doesn't work
**Fix:**
1. Check browser console (F12) for errors
2. Make sure server is running
3. Verify database has user accounts

---

## 📱 What You Can Do

### As Admin:
✅ Manage all residents  
✅ View all invoices  
✅ Close maintenance requests  
✅ Generate reports  

### As Accountant:
✅ Generate invoices  
✅ Track payments  
✅ View financial reports  

### As Resident:
✅ View your invoices  
✅ Make payments  
✅ Submit maintenance requests  
✅ View payment history  

---

## 🎯 Test the System

Try this simple test:

1. **Login as Resident** (resident1/resident123)
2. Click "My Invoices" - See 1 pending invoice
3. Click "Pay" button
4. Select "Bank Transfer"
5. Click "Pay Now"
6. ✅ Success! Invoice is now paid

7. **Logout** and **Login as Admin** (admin/admin123)
8. Check dashboard - Pending Payments decreased
9. Check "Billing" - Invoice status is "Paid"

---

## 📚 Need More Help?

Check these files in your project:
- **README.md** - Complete documentation
- **SETUP_GUIDE.md** - Detailed setup instructions
- **USER_GUIDE.md** - How to use each feature
- **TESTING_GUIDE.md** - Full testing scenarios

---

## 🎓 Project Details

**Developed for:** SE-322 Software Design and Architecture  
**By:** Abdul Hakeem Lashari (2023007) & Muhammad Sawaiz Aslam (2023505)  
**Features:** 
- Role-based authentication
- Invoice management
- Payment processing
- Maintenance tracking
- Report generation

---

## ✅ Checklist

Before you start, make sure you have:
- [ ] MySQL installed and running
- [ ] Node.js installed (v14+)
- [ ] Project files downloaded
- [ ] Database created (schema.sql executed)
- [ ] .env file configured
- [ ] Dependencies installed (npm install)
- [ ] Server running (npm start)
- [ ] Browser open to localhost:3000

---

## 🎬 Demo Flow (Show to instructor)

1. **Start** - Show login page
2. **Login as Admin** - Show dashboard with stats
3. **Add Resident** - Create new resident
4. **Login as Accountant** - Generate invoice for new resident
5. **Login as Resident** - View and pay invoice
6. **Submit Maintenance** - Create maintenance request
7. **Back to Admin** - Close the maintenance request
8. **Generate Report** - Show payment summary

**Total Demo Time:** 5-7 minutes

---

## 💡 Pro Tips

1. Keep MySQL running while using the app
2. Use Chrome or Edge for best experience
3. Check browser console (F12) if something goes wrong
4. Server logs show what's happening in real-time
5. Sample data is already loaded - ready to demo immediately

---

## 🎉 That's It!

Your Housing Society ERP is **ready to use**.

**Questions?** Check the documentation files.  
**Issues?** Look at the TESTING_GUIDE.md troubleshooting section.

**Happy Testing! 🚀**
