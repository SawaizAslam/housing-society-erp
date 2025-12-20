const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'housing_society.db');
const db = new Database(dbPath);

console.log('Creating complete SQLite database schema...');

// Create all tables including visitor management
db.exec(`
-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'accountant', 'resident')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Residents table
CREATE TABLE IF NOT EXISTS residents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    unit TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Invoices table
CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    resident_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    due_date DATE NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'paid', 'overdue')),
    paid_date DATETIME NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    payment_method TEXT NOT NULL CHECK(payment_method IN ('cash', 'bank_transfer', 'check')),
    payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
);

-- Maintenance requests table
CREATE TABLE IF NOT EXISTS maintenance_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    resident_id INTEGER NOT NULL,
    issue TEXT NOT NULL,
    priority TEXT DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high')),
    status TEXT DEFAULT 'open' CHECK(status IN ('open', 'closed')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);

-- Visitor Management Tables
CREATE TABLE IF NOT EXISTS visitor_passes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    resident_id INTEGER NOT NULL,
    visitor_name TEXT NOT NULL,
    visitor_phone TEXT,
    visitor_id_type TEXT NOT NULL CHECK(visitor_id_type IN ('aadhar', 'pan', 'driving_license', 'passport')),
    visitor_id_number TEXT NOT NULL,
    visit_purpose TEXT NOT NULL,
    expected_duration INTEGER DEFAULT 240,
    visit_date DATE NOT NULL,
    visit_time TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected', 'checked_in', 'checked_out', 'expired')),
    approved_by INTEGER NULL,
    approved_at DATETIME NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS visitor_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pass_id INTEGER NOT NULL,
    entry_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    exit_time DATETIME NULL,
    entry_by INTEGER NULL,
    exit_by INTEGER NULL,
    entry_notes TEXT,
    exit_notes TEXT,
    photo_path TEXT NULL,
    FOREIGN KEY (pass_id) REFERENCES visitor_passes(id) ON DELETE CASCADE,
    FOREIGN KEY (entry_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (exit_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS visitor_access_areas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pass_id INTEGER NOT NULL,
    area_name TEXT NOT NULL,
    area_type TEXT NOT NULL CHECK(area_type IN ('building', 'amenity', 'common_area')),
    access_granted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    access_granted_by INTEGER NULL,
    FOREIGN KEY (pass_id) REFERENCES visitor_passes(id) ON DELETE CASCADE,
    FOREIGN KEY (access_granted_by) REFERENCES users(id) ON DELETE SET NULL
);
`);

console.log('All tables created successfully!');

// Clear existing data to avoid conflicts
db.exec('DELETE FROM users; DELETE FROM residents; DELETE FROM invoices; DELETE FROM payments; DELETE FROM maintenance_requests; DELETE FROM visitor_passes; DELETE FROM visitor_logs; DELETE FROM visitor_access_areas;');

console.log('Cleared existing data');

// Hash passwords
const adminPassword = bcrypt.hashSync('admin123', 10);
const accountantPassword = bcrypt.hashSync('accountant123', 10);
const residentPassword = bcrypt.hashSync('resident123', 10);

// Insert users
const insertUser = db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)');
insertUser.run('admin', adminPassword, 'admin');
insertUser.run('accountant', accountantPassword, 'accountant');
insertUser.run('resident1', residentPassword, 'resident');
insertUser.run('resident2', residentPassword, 'resident');
insertUser.run('resident3', residentPassword, 'resident');

console.log('Default users created');

// Insert residents
const insertResident = db.prepare('INSERT INTO residents (name, unit, email, phone) VALUES (?, ?, ?, ?)');
insertResident.run('John Doe', 'A-101', 'john.doe@email.com', '555-0101');
insertResident.run('Jane Smith', 'A-102', 'jane.smith@email.com', '555-0102');
insertResident.run('Bob Johnson', 'B-201', 'bob.johnson@email.com', '555-0201');
insertResident.run('Alice Williams', 'B-202', 'alice.williams@email.com', '555-0202');
insertResident.run('Charlie Brown', 'C-301', 'charlie.brown@email.com', '555-0301');

console.log('Sample residents created');

// Insert invoices
const insertInvoice = db.prepare('INSERT INTO invoices (resident_id, amount, due_date, description, status) VALUES (?, ?, ?, ?, ?)');
insertInvoice.run(1, 500.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'pending');
insertInvoice.run(2, 500.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'paid');
insertInvoice.run(3, 500.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'pending');
insertInvoice.run(4, 500.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'paid');
insertInvoice.run(5, 500.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'pending');

console.log('Sample invoices created');

// Insert payments
const insertPayment = db.prepare('INSERT INTO payments (invoice_id, amount, payment_method) VALUES (?, ?, ?)');
insertPayment.run(2, 500.00, 'bank_transfer');
insertPayment.run(4, 500.00, 'cash');

console.log('Sample payments created');

// Insert maintenance requests
const insertMaintenance = db.prepare('INSERT INTO maintenance_requests (resident_id, issue, priority, status) VALUES (?, ?, ?, ?)');
insertMaintenance.run(1, 'Leaking faucet in kitchen', 'high', 'open');
insertMaintenance.run(2, 'Broken door lock', 'medium', 'open');
insertMaintenance.run(3, 'AC not cooling properly', 'high', 'open');
insertMaintenance.run(4, 'Light bulb replacement needed', 'low', 'closed');
insertMaintenance.run(5, 'Parking space marking faded', 'low', 'open');

console.log('Sample maintenance requests created');

// Insert sample visitor data
const insertVisitorPass = db.prepare('INSERT INTO visitor_passes (resident_id, visitor_name, visitor_phone, visitor_id_type, visitor_id_number, visit_purpose, visit_date, visit_time, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
insertVisitorPass.run(1, 'Priya Sharma', '9876543210', 'aadhar', '1234-5678-9012', 'Family Visit', '2025-12-16', '14:00:00', 'pending');
insertVisitorPass.run(2, 'Rahul Gupta', '8765432109', 'pan', 'ABCDE1234F', 'Business Meeting', '2025-12-16', '10:30:00', 'approved');
insertVisitorPass.run(3, 'Maria Rodriguez', '7654321098', 'passport', 'P12345678', 'Friend Visit', '2025-12-16', '16:00:00', 'pending');

console.log('Sample visitor passes created');

// Insert sample visitor logs
const insertVisitorLog = db.prepare('INSERT INTO visitor_logs (pass_id, entry_time, entry_by, entry_notes) VALUES (?, ?, ?, ?)');
insertVisitorLog.run(2, '2025-12-16 10:25:00', 1, 'Visitor arrived 5 minutes early');
insertVisitorLog.run(2, '2025-12-16 12:45:00', 1, 'Visitor exited after meeting');

console.log('Sample visitor logs created');

// Verify users
const users = db.prepare('SELECT * FROM users').all();
console.log('\nCreated users:');
users.forEach(user => {
    console.log(`- ${user.username} (${user.role})`);
});

// Verify residents
const residents = db.prepare('SELECT * FROM residents').all();
console.log('\nCreated residents:');
residents.forEach(resident => {
    console.log(`- ${resident.name} (${resident.unit})`);
});

db.close();
console.log('\n✅ Complete database initialized successfully!');
console.log('Database file: ' + dbPath);
console.log('\n🔑 WORKING LOGIN CREDENTIALS:');
console.log('Admin: admin / admin123');
console.log('Accountant: accountant / accountant123');
console.log('Resident 1: resident1 / resident123');
console.log('Resident 2: resident2 / resident123');
console.log('Resident 3: resident3 / resident123');
