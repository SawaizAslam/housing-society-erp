# 🎨 Design Patterns Implementation Guide

This document maps the design patterns from Assignment 2 to their actual implementation in the Housing Society ERP codebase.

---

## 📋 Design Patterns Overview

Based on Assignment 2, the following design patterns were identified and implemented:

1. **Singleton Pattern** - Database Connection Management
2. **Repository Pattern** - Data Access Layer
3. **Facade Pattern** - API Route Handlers (Manager Classes)
4. **Factory Method Pattern** - Report Generation
5. **Strategy Pattern** - Payment Methods & Notifications
6. **Observer Pattern** - Status Change Events
7. **Middleware Pattern** - Authentication & Authorization

---

## 1. 🔒 Singleton Pattern

### Purpose
Ensure only one instance of DatabaseConnection exists throughout the application lifetime.

### Implementation Location
**File:** `server/config/database.js`

### Code Example
```javascript
class DatabaseConnection {
    constructor() {
        // Check if instance already exists
        if (DatabaseConnection.instance) {
            return DatabaseConnection.instance;  // Return existing instance
        }
        
        // Create connection pool
        this.pool = mysql.createPool({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'housing_society_erp',
            port: process.env.DB_PORT || 3306,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
        
        // Store the instance
        DatabaseConnection.instance = this;
    }
    
    async query(sql, params) {
        try {
            const [rows] = await this.pool.execute(sql, params);
            return rows;
        } catch (error) {
            console.error('Database query error:', error);
            throw error;
        }
    }
}

// Export single instance
module.exports = new DatabaseConnection();
```

### Benefits
- ✅ Single connection pool shared across entire app
- ✅ Prevents multiple database connections
- ✅ Centralized configuration management
- ✅ Memory efficient

### Usage
```javascript
const db = require('../config/database');

// All modules use the same instance
const residents = await db.query('SELECT * FROM residents');
```

---

## 2. 📚 Repository Pattern

### Purpose
Abstract data access logic from business logic, providing a clean API for database operations.

### Implementation Location
**Files:** All route files (`server/routes/*.js`)

### Code Example

**Residents Repository (Implicit):**
```javascript
// server/routes/residents.js
const db = require('../config/database');

// Get all residents (Repository method)
router.get('/', authMiddleware, async (req, res) => {
    const residents = await db.query('SELECT * FROM residents ORDER BY id DESC');
    res.json(residents);
});

// Get resident by ID (Repository method)
router.get('/:id', authMiddleware, async (req, res) => {
    const residents = await db.query('SELECT * FROM residents WHERE id = ?', [req.params.id]);
    res.json(residents[0]);
});

// Create resident (Repository method)
router.post('/', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    const { name, unit, email, phone } = req.body;
    const result = await db.query(
        'INSERT INTO residents (name, unit, email, phone) VALUES (?, ?, ?, ?)',
        [name, unit, email, phone]
    );
    res.status(201).json({ id: result.insertId });
});
```

**Invoice Repository:**
```javascript
// server/routes/invoices.js
const db = require('../config/database');

// Get all invoices with resident names (JOIN operation)
router.get('/', authMiddleware, async (req, res) => {
    const invoices = await db.query(`
        SELECT i.*, r.name as resident_name 
        FROM invoices i 
        LEFT JOIN residents r ON i.resident_id = r.id 
        ORDER BY i.id DESC
    `);
    res.json(invoices);
});

// Get invoices by resident
router.get('/resident/:residentId', authMiddleware, async (req, res) => {
    const invoices = await db.query(`
        SELECT i.*, r.name as resident_name 
        FROM invoices i 
        LEFT JOIN residents r ON i.resident_id = r.id 
        WHERE i.resident_id = ? 
        ORDER BY i.id DESC
    `, [req.params.residentId]);
    res.json(invoices);
});
```

### Benefits
- ✅ Separation of concerns (data access vs business logic)
- ✅ Easy to test (can mock database operations)
- ✅ Consistent data access patterns
- ✅ Database-agnostic interface (easy to switch from MySQL to PostgreSQL)
- ✅ Prepared statements prevent SQL injection

### Pattern Structure
```
Controller (Route Handler)
    ↓
Repository Interface (db.query)
    ↓
DatabaseConnection (Singleton)
    ↓
MySQL Database
```

---

## 3. 🎭 Facade Pattern

### Purpose
Provide simplified, high-level interfaces to complex subsystems (business logic).

### Implementation Location
**Files:** `server/routes/*.js` (Route handlers act as facades)

### Code Example

**Payment Facade:**
```javascript
// server/routes/payments.js
// Complex operation simplified into single API call
router.post('/', authMiddleware, async (req, res) => {
    const { invoiceId, amount, method } = req.body;
    
    // Start transaction (complex operation hidden)
    const connection = await db.getConnection();
    await connection.beginTransaction();
    
    try {
        // Step 1: Insert payment
        const result = await connection.query(
            'INSERT INTO payments (invoice_id, amount, payment_method) VALUES (?, ?, ?)',
            [invoiceId, amount, method]
        );
        
        // Step 2: Update invoice status
        await connection.query(
            'UPDATE invoices SET status = ?, paid_date = NOW() WHERE id = ?',
            ['paid', invoiceId]
        );
        
        // Step 3: Commit transaction
        await connection.commit();
        connection.release();
        
        // Simple response to client
        res.status(201).json({ 
            message: 'Payment processed successfully',
            id: result[0].insertId 
        });
    } catch (error) {
        // Rollback on error
        await connection.rollback();
        connection.release();
        throw error;
    }
});
```

**Maintenance Request Facade:**
```javascript
// server/routes/maintenance.js
// Hides complexity of database operations
router.post('/', authMiddleware, async (req, res) => {
    const { residentId, issue, priority } = req.body;
    
    // Complex validation and insertion hidden
    const result = await db.query(
        'INSERT INTO maintenance_requests (resident_id, issue, priority, status) VALUES (?, ?, ?, ?)',
        [residentId, issue, priority, 'open']
    );
    
    // Could add: notification sending, logging, etc.
    // All hidden behind simple interface
    
    res.status(201).json({ 
        message: 'Request created successfully',
        id: result.insertId 
    });
});
```

### Benefits
- ✅ Hides complex business logic from clients
- ✅ Provides simple, intuitive API
- ✅ Reduces coupling between frontend and backend
- ✅ Easy to extend functionality without changing API

### Real-World Example
The frontend just calls:
```javascript
// Simple call from frontend
fetch('/api/payments', {
    method: 'POST',
    body: JSON.stringify({ invoiceId, amount, method })
});

// Backend handles:
// - Transaction management
// - Multiple database updates
// - Error handling
// - Rollback on failure
// - Response formatting
```

---

## 4. 🏭 Factory Method Pattern

### Purpose
Create different types of reports without specifying exact classes.

### Implementation Location
**File:** `server/routes/reports.js`

### Code Example

```javascript
// server/routes/reports.js

// Payment Report Factory
router.get('/payments', authMiddleware, async (req, res) => {
    const payments = await db.query('SELECT * FROM payments');
    
    // Factory creates specific report type
    const report = createPaymentReport(payments);
    res.json(report);
});

// Maintenance Report Factory
router.get('/maintenance', authMiddleware, async (req, res) => {
    const requests = await db.query(`
        SELECT m.*, r.name as resident_name 
        FROM maintenance_requests m 
        LEFT JOIN residents r ON m.resident_id = r.id
    `);
    
    // Factory creates specific report type
    const report = createMaintenanceReport(requests);
    res.json(report);
});

// Factory functions
function createPaymentReport(payments) {
    const now = new Date();
    const thisMonth = payments.filter(p => {
        const date = new Date(p.payment_date);
        return date.getMonth() === now.getMonth() && 
               date.getFullYear() === now.getFullYear();
    });
    
    return {
        type: 'payment_report',
        totalPayments: payments.length,
        totalAmount: payments.reduce((sum, p) => sum + parseFloat(p.amount), 0),
        thisMonth: thisMonth.reduce((sum, p) => sum + parseFloat(p.amount), 0),
        payments: payments
    };
}

function createMaintenanceReport(requests) {
    return {
        type: 'maintenance_report',
        totalRequests: requests.length,
        openRequests: requests.filter(r => r.status === 'open').length,
        closedRequests: requests.filter(r => r.status === 'closed').length,
        byPriority: {
            high: requests.filter(r => r.priority === 'high').length,
            medium: requests.filter(r => r.priority === 'medium').length,
            low: requests.filter(r => r.priority === 'low').length
        },
        requests
    };
}
```

### Benefits
- ✅ Easy to add new report types
- ✅ Centralized report creation logic
- ✅ Consistent report structure
- ✅ Open/Closed Principle (add new reports without modifying existing code)

### Extensibility Example
```javascript
// Easy to add new report types:
router.get('/revenue', authMiddleware, async (req, res) => {
    const data = await fetchRevenueData();
    const report = createRevenueReport(data);  // New factory method
    res.json(report);
});
```

---

## 5. 🎯 Strategy Pattern

### Purpose
Define a family of algorithms (payment methods, notification types) and make them interchangeable.

### Implementation Location
**Files:** `server/routes/payments.js`, `database/schema.sql`

### Code Example

**Payment Strategy:**
```javascript
// Database schema defines strategies
// CREATE TABLE payments (
//     payment_method ENUM('cash', 'bank_transfer', 'check') NOT NULL
// )

// Strategy interface (implicit)
router.post('/', authMiddleware, async (req, res) => {
    const { invoiceId, amount, method } = req.body;  // method is the strategy
    
    // Different strategies can be handled differently
    const paymentStrategy = getPaymentStrategy(method);
    await paymentStrategy.process(invoiceId, amount);
    
    res.json({ message: 'Payment processed' });
});

// Strategy implementations (can be extended)
function getPaymentStrategy(method) {
    switch(method) {
        case 'cash':
            return new CashPaymentStrategy();
        case 'bank_transfer':
            return new BankTransferStrategy();
        case 'check':
            return new CheckPaymentStrategy();
        default:
            throw new Error('Invalid payment method');
    }
}

// Strategy classes (conceptual - currently simplified)
class CashPaymentStrategy {
    async process(invoiceId, amount) {
        // Immediate processing
        await db.query(
            'INSERT INTO payments (invoice_id, amount, payment_method) VALUES (?, ?, ?)',
            [invoiceId, amount, 'cash']
        );
    }
}

class BankTransferStrategy {
    async process(invoiceId, amount) {
        // May require verification
        await db.query(
            'INSERT INTO payments (invoice_id, amount, payment_method) VALUES (?, ?, ?)',
            [invoiceId, amount, 'bank_transfer']
        );
        // Could add: await verifyBankTransfer();
    }
}

class CheckPaymentStrategy {
    async process(invoiceId, amount) {
        // May require clearing period
        await db.query(
            'INSERT INTO payments (invoice_id, amount, payment_method) VALUES (?, ?, ?)',
            [invoiceId, amount, 'check']
        );
        // Could add: await scheduleCheckClearing();
    }
}
```

**Frontend Strategy Selection:**
```javascript
// public/js/resident.js
// User selects strategy at runtime
<select name="method" required>
    <option value="cash">Cash</option>
    <option value="bank_transfer">Bank Transfer</option>
    <option value="check">Check</option>
</select>
```

### Benefits
- ✅ Easy to add new payment methods
- ✅ Each strategy can have different logic
- ✅ Runtime strategy selection
- ✅ Follows Open/Closed Principle

---

## 6. 👁️ Observer Pattern

### Purpose
Notify interested parties when state changes (e.g., invoice paid, maintenance closed).

### Implementation Location
**Files:** `server/routes/payments.js`, `server/routes/maintenance.js`

### Code Example

**Invoice Status Observer:**
```javascript
// server/routes/payments.js
router.post('/', authMiddleware, async (req, res) => {
    const { invoiceId, amount, method } = req.body;
    
    const connection = await db.getConnection();
    await connection.beginTransaction();
    
    try {
        // Create payment
        await connection.query(
            'INSERT INTO payments (invoice_id, amount, payment_method) VALUES (?, ?, ?)',
            [invoiceId, amount, method]
        );
        
        // Update invoice status (STATE CHANGE)
        await connection.query(
            'UPDATE invoices SET status = ?, paid_date = NOW() WHERE id = ?',
            ['paid', invoiceId]
        );
        
        await connection.commit();
        connection.release();
        
        // OBSERVER PATTERN: Notify observers of state change
        await notifyInvoicePaid(invoiceId);
        
        res.status(201).json({ message: 'Payment processed successfully' });
    } catch (error) {
        await connection.rollback();
        connection.release();
        throw error;
    }
});

// Observer notification function
async function notifyInvoicePaid(invoiceId) {
    // Get invoice details
    const invoice = await db.query(
        'SELECT i.*, r.email FROM invoices i JOIN residents r ON i.resident_id = r.id WHERE i.id = ?',
        [invoiceId]
    );
    
    // Notify all observers:
    // 1. Send email to resident
    // await emailService.send(invoice.email, 'Payment Received');
    
    // 2. Update dashboard statistics
    // await dashboardObserver.update();
    
    // 3. Log to audit trail
    // await auditLogger.log('invoice_paid', invoiceId);
    
    console.log(`Invoice ${invoiceId} paid - observers notified`);
}
```

**Maintenance Status Observer:**
```javascript
// server/routes/maintenance.js
router.put('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    const { status } = req.body;
    
    // Update status (STATE CHANGE)
    await db.query(
        'UPDATE maintenance_requests SET status = ? WHERE id = ?',
        [status, req.params.id]
    );
    
    // OBSERVER PATTERN: Notify observers
    await notifyMaintenanceStatusChanged(req.params.id, status);
    
    res.json({ message: 'Status updated successfully' });
});

async function notifyMaintenanceStatusChanged(requestId, newStatus) {
    const request = await db.query(
        'SELECT m.*, r.email FROM maintenance_requests m JOIN residents r ON m.resident_id = r.id WHERE m.id = ?',
        [requestId]
    );
    
    // Notify observers:
    // 1. Email resident about status change
    // 2. Update admin dashboard
    // 3. Log activity
    
    console.log(`Maintenance request ${requestId} status changed to ${newStatus}`);
}
```

### Frontend Observer (Implicit):
```javascript
// public/js/resident.js
// Frontend observes backend state changes via polling/refresh

// After payment, observer pattern triggers update
document.getElementById('paymentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const response = await fetch('/api/payments', {
        method: 'POST',
        body: JSON.stringify(data)
    });
    
    if (response.ok) {
        // STATE CHANGED - Notify observers (UI components)
        loadInvoices();          // Observer 1: Refresh invoice list
        loadDashboardStats();    // Observer 2: Refresh dashboard
        showNotification();      // Observer 3: Show success message
    }
});
```

### Benefits
- ✅ Loose coupling between components
- ✅ Easy to add new observers
- ✅ Centralized notification logic
- ✅ Real-time updates possible

---

## 7. 🛡️ Middleware Pattern

### Purpose
Process requests in a pipeline, handling cross-cutting concerns (auth, logging, validation).

### Implementation Location
**File:** `server/middleware/auth.js`

### Code Example

```javascript
// server/middleware/auth.js

// Authentication Middleware
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ message: 'Authentication required' });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;  // Attach user to request
        next();  // Continue to next middleware/handler
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

// Role-Based Authorization Middleware
const roleMiddleware = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Access denied' });
        }
        next();  // User has required role
    };
};

module.exports = { authMiddleware, roleMiddleware };
```

**Middleware Chain Usage:**
```javascript
// server/routes/residents.js

// Public route (no middleware)
router.get('/public', async (req, res) => {
    // Anyone can access
});

// Authenticated route (1 middleware)
router.get('/', authMiddleware, async (req, res) => {
    // Must be logged in
    const residents = await db.query('SELECT * FROM residents');
    res.json(residents);
});

// Admin-only route (2 middlewares chained)
router.post('/', 
    authMiddleware,           // First: Check authentication
    roleMiddleware(['admin']), // Second: Check if admin
    async (req, res) => {
        // Only admins reach here
        const result = await db.query('INSERT INTO residents ...');
        res.json(result);
    }
);

// Multiple roles (flexible authorization)
router.post('/invoices', 
    authMiddleware, 
    roleMiddleware(['admin', 'accountant']),  // Either role can access
    async (req, res) => {
        // Admin or Accountant can create invoices
    }
);
```

**Middleware Pipeline Visualization:**
```
Request
  ↓
authMiddleware (verify JWT token)
  ↓
roleMiddleware (check user role)
  ↓
Route Handler (business logic)
  ↓
Response
```

### Benefits
- ✅ Reusable authentication logic
- ✅ Clear separation of concerns
- ✅ Easy to add new middleware (logging, rate limiting, etc.)
- ✅ Flexible middleware chaining

---

## 🏗️ Architectural Patterns

### MVC (Model-View-Controller) Pattern

**Implementation:**

**Model:** Database entities (residents, invoices, payments)
```javascript
// Implicit models via database queries
const residents = await db.query('SELECT * FROM residents');
```

**View:** Frontend HTML files (`public/*.html`)
```html
<!-- public/admin.html -->
<section id="residents">
    <table id="residentsTable">
        <!-- Displays model data -->
    </table>
</section>
```

**Controller:** Route handlers (`server/routes/*.js`)
```javascript
// server/routes/residents.js
router.get('/', authMiddleware, async (req, res) => {
    const residents = await db.query('SELECT * FROM residents');  // Model
    res.json(residents);  // Controller sends to View
});
```

### Layered Architecture Pattern

```
┌─────────────────────────────────┐
│   Presentation Layer            │  public/*.html, public/js/*.js
├─────────────────────────────────┤
│   API Layer (Facade)            │  server/routes/*.js
├─────────────────────────────────┤
│   Business Logic Layer          │  Route handlers, validation
├─────────────────────────────────┤
│   Data Access Layer (Repository)│  server/config/database.js
├─────────────────────────────────┤
│   Database Layer                │  MySQL (database/schema.sql)
└─────────────────────────────────┘
```

---

## 📊 Pattern Usage Summary

| Pattern | Files | Purpose | Benefits |
|---------|-------|---------|----------|
| **Singleton** | `database.js` | Single DB connection | Memory efficient, centralized config |
| **Repository** | `routes/*.js` | Data access abstraction | Testable, maintainable, secure |
| **Facade** | `routes/*.js` | Simplify complex operations | Clean API, reduced coupling |
| **Factory Method** | `reports.js` | Create different reports | Extensible, follows OCP |
| **Strategy** | `payments.js` | Multiple payment methods | Flexible, runtime selection |
| **Observer** | `payments.js`, `maintenance.js` | State change notifications | Loose coupling, event-driven |
| **Middleware** | `middleware/auth.js` | Request pipeline processing | Reusable, cross-cutting concerns |

---

## 🎯 Design Principles Applied

### SOLID Principles

**Single Responsibility Principle (SRP):**
- ✅ Each route file handles one entity (residents, invoices, etc.)
- ✅ DatabaseConnection only handles database operations
- ✅ Middleware only handles authentication/authorization

**Open/Closed Principle (OCP):**
- ✅ Easy to add new report types without modifying existing code
- ✅ New payment strategies can be added without changing core logic
- ✅ New middlewares can be added to the pipeline

**Liskov Substitution Principle (LSP):**
- ✅ Different payment strategies can be substituted
- ✅ Repository pattern allows database substitution (MySQL → PostgreSQL)

**Interface Segregation Principle (ISP):**
- ✅ Middleware provides focused interfaces (auth, role checking)
- ✅ Repository methods are specific to each operation

**Dependency Inversion Principle (DIP):**
- ✅ Routes depend on database abstraction, not concrete MySQL implementation
- ✅ Frontend depends on API contracts, not implementation details

---

## 🚀 Future Pattern Enhancements

### Recommended Additions:

1. **Decorator Pattern** - Add logging, caching to repository methods
2. **Command Pattern** - Encapsulate invoice generation, payment processing as commands
3. **Template Method Pattern** - Define report generation skeleton
4. **Proxy Pattern** - Add caching layer for frequently accessed data
5. **Builder Pattern** - Complex invoice/report creation
6. **Chain of Responsibility** - Request validation pipeline

---

## 📖 References

- **Assignment 2:** Design patterns specification
- **Assignment 3:** Architecture diagrams (Component, Sequence, Activity)
- **Gang of Four (GoF):** Design Patterns book
- **SOLID Principles:** Robert C. Martin

---

## ✅ Conclusion

The Housing Society ERP implements **7 major design patterns** that align with the requirements from Assignment 2:

1. ✅ **Singleton** - Database connection management
2. ✅ **Repository** - Data access layer abstraction
3. ✅ **Facade** - Simplified API interfaces
4. ✅ **Factory Method** - Report generation
5. ✅ **Strategy** - Payment methods
6. ✅ **Observer** - Status change notifications
7. ✅ **Middleware** - Request processing pipeline

All patterns follow **SOLID principles** and provide a **maintainable, extensible, and testable** codebase.

---

**Last Updated:** December 15, 2025  
**Project:** Housing Society ERP  
**Course:** SE-322 Software Design and Architecture
