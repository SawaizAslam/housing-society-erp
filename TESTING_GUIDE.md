# 🧪 Testing Instructions - Housing Society ERP

## Prerequisites Before Testing

1. ✅ MySQL is installed and running
2. ✅ Database schema has been executed (database/schema.sql)
3. ✅ Node.js dependencies are installed (npm install)
4. ✅ .env file is configured with correct database credentials
5. ✅ Server is running (npm start or start.bat)

---

## 🎯 Complete Test Scenarios

### Test 1: Admin Login & Dashboard

**Steps:**
1. Open http://localhost:3000/index.html
2. Enter credentials:
   - Username: `admin`
   - Password: `admin123`
   - Role: `Administrator`
3. Click "Login"

**Expected Results:**
- ✅ Redirects to admin.html
- ✅ Shows "Welcome, admin" in sidebar
- ✅ Dashboard displays 4 stat cards:
  - Total Residents: 5
  - Pending Payments: 3
  - Open Maintenance: 4
  - Monthly Revenue: $1000.00

---

### Test 2: Admin - Add New Resident

**Steps:**
1. Login as admin
2. Click "Residents" in sidebar
3. Click "Add New Resident" button
4. Fill form:
   - Name: Test User
   - Unit: D-401
   - Email: test@email.com
   - Phone: 555-9999
5. Click "Save"

**Expected Results:**
- ✅ Success alert appears
- ✅ Modal closes
- ✅ New resident appears in table
- ✅ Total residents count increases

---

### Test 3: Admin - View and Close Maintenance Request

**Steps:**
1. Login as admin
2. Click "Maintenance" in sidebar
3. Find an "Open" request
4. Click "Close" button
5. Confirm action

**Expected Results:**
- ✅ Success message appears
- ✅ Request status changes to "Closed"
- ✅ "Close" button becomes "Closed" text
- ✅ Open Maintenance count decreases

---

### Test 4: Accountant Login & Generate Invoice

**Steps:**
1. Logout (or open in incognito)
2. Open http://localhost:3000/index.html
3. Login with:
   - Username: `accountant`
   - Password: `accountant123`
   - Role: `Accountant`
4. Click "Invoices" in sidebar
5. Click "Generate Invoice"
6. Fill form:
   - Resident: Select any resident
   - Amount: 750.00
   - Due Date: Select future date
   - Description: Test invoice
7. Click "Generate"

**Expected Results:**
- ✅ Redirects to accountant.html
- ✅ Dashboard shows financial stats
- ✅ Modal appears with resident dropdown
- ✅ Success message after submission
- ✅ New invoice appears in table
- ✅ Total Invoices count increases

---

### Test 5: Resident Login & View Invoices

**Steps:**
1. Logout
2. Login with:
   - Username: `resident1`
   - Password: `resident123`
   - Role: `Resident`
3. View dashboard
4. Click "My Invoices"

**Expected Results:**
- ✅ Redirects to resident.html
- ✅ Dashboard shows:
  - Pending Invoices count
  - Total Due amount
  - Open Requests count
- ✅ Invoices table shows resident's invoices only
- ✅ Pending invoices have "Pay" button

---

### Test 6: Resident - Make Payment

**Steps:**
1. Login as resident1
2. Click "My Invoices"
3. Find a pending invoice
4. Click "Pay" button
5. Select payment method: "Bank Transfer"
6. Click "Pay Now"

**Expected Results:**
- ✅ Payment modal opens
- ✅ Amount field is pre-filled
- ✅ Success message after payment
- ✅ Modal closes
- ✅ Invoice status changes to "Paid"
- ✅ Invoice disappears from pending list
- ✅ Pending Invoices count decreases
- ✅ Total Due amount decreases

---

### Test 7: Resident - Submit Maintenance Request

**Steps:**
1. Login as resident1
2. Click "Maintenance" in sidebar
3. Click "New Request" button
4. Fill form:
   - Issue: "AC not cooling properly"
   - Priority: "High"
5. Click "Submit Request"

**Expected Results:**
- ✅ Modal opens with form
- ✅ Success message appears
- ✅ Modal closes
- ✅ New request appears in table
- ✅ Open Requests count increases
- ✅ Status shows "Open"

---

### Test 8: View Payment History

**Steps:**
1. Login as resident1
2. Click "Payment History" in sidebar

**Expected Results:**
- ✅ Table shows all past payments
- ✅ Displays: Payment #, Invoice #, Amount, Date, Method
- ✅ Sorted by most recent first

---

### Test 9: Accountant - View All Payments

**Steps:**
1. Login as accountant
2. Click "Payments" in sidebar

**Expected Results:**
- ✅ Table shows all payments from all residents
- ✅ Includes resident names
- ✅ Shows payment methods
- ✅ Displays payment dates

---

### Test 10: Generate Payment Report

**Steps:**
1. Login as admin or accountant
2. Click "Reports" in sidebar
3. Click "Payment Report" button

**Expected Results:**
- ✅ Report displays below buttons
- ✅ Shows:
  - Total Payments count
  - Total Amount
  - This Month amount
- ✅ Data is accurate

---

### Test 11: Admin - Delete Resident

**Steps:**
1. Login as admin
2. Click "Residents"
3. Find a test resident
4. Click "Delete"
5. Confirm deletion

**Expected Results:**
- ✅ Confirmation dialog appears
- ✅ Success message after confirmation
- ✅ Resident removed from table
- ✅ Total Residents count decreases

---

### Test 12: Role-Based Access Control

**Attempt 1: Resident accessing admin page**
1. Login as resident1
2. Manually navigate to: http://localhost:3000/admin.html

**Expected Result:**
- ✅ Redirects back to index.html (login page)

**Attempt 2: Accountant accessing resident page**
1. Login as accountant
2. Manually navigate to: http://localhost:3000/resident.html

**Expected Result:**
- ✅ Redirects back to index.html

---

### Test 13: Invalid Login

**Steps:**
1. Go to login page
2. Enter:
   - Username: wronguser
   - Password: wrongpass
   - Role: Admin
3. Click Login

**Expected Results:**
- ✅ Error message appears: "Invalid credentials"
- ✅ User remains on login page
- ✅ No redirect occurs

---

### Test 14: Logout Functionality

**Steps:**
1. Login as any user
2. Click "Logout" in sidebar

**Expected Results:**
- ✅ Redirects to login page
- ✅ Token cleared from localStorage
- ✅ Cannot access dashboard without login
- ✅ Manual navigation to dashboard redirects to login

---

### Test 15: Invoice Status Updates

**Steps:**
1. Login as accountant
2. View invoices table
3. Note different status badges

**Expected Results:**
- ✅ "Pending" badges are yellow
- ✅ "Paid" badges are green
- ✅ Status is clearly visible
- ✅ Badges have proper styling

---

### Test 16: Maintenance Priority Levels

**Steps:**
1. Login as resident
2. Submit 3 maintenance requests:
   - One with Low priority
   - One with Medium priority
   - One with High priority
3. View maintenance table

**Expected Results:**
- ✅ All three priorities are accepted
- ✅ Priority displays correctly in table
- ✅ Can filter/identify by priority

---

### Test 17: Responsive Design

**Steps:**
1. Login as any user
2. Open browser DevTools (F12)
3. Toggle device toolbar
4. Test different screen sizes:
   - Mobile (375px)
   - Tablet (768px)
   - Desktop (1920px)

**Expected Results:**
- ✅ Layout adjusts to screen size
- ✅ Sidebar collapses on mobile
- ✅ Tables are scrollable on small screens
- ✅ All buttons remain accessible
- ✅ Text remains readable

---

### Test 18: Navigation Between Sections

**Steps:**
1. Login as admin
2. Click through each sidebar item:
   - Dashboard
   - Residents
   - Billing
   - Maintenance
   - Reports

**Expected Results:**
- ✅ Each section loads correctly
- ✅ Active nav item is highlighted
- ✅ Previous section is hidden
- ✅ Data loads for each section
- ✅ No console errors

---

### Test 19: Multiple Payment Methods

**Steps:**
1. Login as resident1
2. Make 3 payments with different methods:
   - Cash
   - Bank Transfer
   - Check
3. View payment history

**Expected Results:**
- ✅ All payment methods are accepted
- ✅ Payment history shows correct method
- ✅ All payments are recorded

---

### Test 20: Database Connection

**Steps:**
1. Stop MySQL service
2. Try to login
3. Check browser console and server logs
4. Restart MySQL
5. Try to login again

**Expected Results:**
- ✅ Login fails when MySQL is down
- ✅ Error message is displayed
- ✅ Server logs show database error
- ✅ Login succeeds when MySQL is up
- ✅ Application recovers gracefully

---

## 🔍 Additional Checks

### Browser Console Check
1. Open DevTools (F12)
2. Check Console tab
3. Look for:
   - ❌ No JavaScript errors
   - ❌ No 404 errors
   - ❌ No CORS errors
   - ✅ Successful API calls (200 status)

### Network Tab Check
1. Open DevTools → Network tab
2. Login and navigate
3. Verify:
   - ✅ API calls return 200 status
   - ✅ JWT token in headers
   - ✅ JSON responses are correct
   - ✅ No failed requests

### Server Console Check
Look for:
- ✅ "Server is running on http://localhost:3000"
- ✅ No database connection errors
- ✅ API request logs appear
- ❌ No error stack traces (during normal operation)

---

## 📊 Test Results Template

```
Test Name: _______________________
Tested By: _______________________
Date: ____________________________
Browser: _________________________

Results:
□ PASS - All expected results achieved
□ FAIL - Issue found (describe below)
□ PARTIAL - Some features work

Issues Found:
_________________________________
_________________________________

Notes:
_________________________________
_________________________________
```

---

## 🐛 Common Issues & Solutions

### Issue: "Cannot connect to database"
**Solution:**
- Verify MySQL is running
- Check .env credentials
- Ensure database exists

### Issue: "Token expired" or redirects to login
**Solution:**
- Login again (tokens expire after 24 hours)
- Clear browser cache and localStorage

### Issue: Data not loading
**Solution:**
- Check browser console for errors
- Verify API endpoint in JS files
- Check server is running

### Issue: Payment not processing
**Solution:**
- Verify invoice ID is valid
- Check invoice is "pending" status
- Look for database errors in server logs

### Issue: 404 errors for files
**Solution:**
- Verify file paths are correct
- Check server is serving static files
- Ensure all files were created

---

## ✅ Full Test Checklist

### Authentication
- [ ] Admin login
- [ ] Accountant login
- [ ] Resident login
- [ ] Invalid login rejected
- [ ] Logout works
- [ ] Role-based redirects

### Admin Features
- [ ] Dashboard stats load
- [ ] Add resident
- [ ] Edit resident
- [ ] Delete resident
- [ ] View invoices
- [ ] View maintenance
- [ ] Close maintenance
- [ ] Generate reports

### Accountant Features
- [ ] Dashboard stats load
- [ ] Generate invoice
- [ ] View all payments
- [ ] Generate payment report

### Resident Features
- [ ] Dashboard stats load
- [ ] View personal invoices
- [ ] Make payment
- [ ] Submit maintenance request
- [ ] View payment history
- [ ] View request history

### UI/UX
- [ ] Responsive on mobile
- [ ] Responsive on tablet
- [ ] Navigation works
- [ ] Modals open/close
- [ ] Tables display data
- [ ] Forms validate input
- [ ] Error messages show

### Security
- [ ] Role-based access works
- [ ] Direct URL access blocked
- [ ] Passwords are hashed
- [ ] JWT tokens validate
- [ ] SQL injection protected

---

## 📝 Test Report Template

```
HOUSING SOCIETY ERP - TEST REPORT
Date: _______________
Tester: _____________

SUMMARY:
Total Tests: 20
Passed: ___
Failed: ___
Pass Rate: ___%

CRITICAL ISSUES:
□ None
□ [Describe]

RECOMMENDATIONS:
1. _____________________
2. _____________________
3. _____________________

OVERALL STATUS:
□ Ready for Production
□ Minor Fixes Needed
□ Major Fixes Needed

Signature: _____________
```

---

**Testing Time Estimate:** 45-60 minutes for complete test suite

**Priority Tests:** 1, 4, 5, 6, 7, 12 (Core functionality)

**Note:** Test with different browsers (Chrome, Firefox, Edge) for full compatibility check.
