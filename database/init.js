const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'housing_society.db');
const db = new Database(dbPath);

console.log('Creating SQLite database schema...');

// Create tables
db.exec(`
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'accountant', 'resident')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS residents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    unit TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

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

CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    payment_method TEXT NOT NULL CHECK(payment_method IN ('cash', 'bank_transfer', 'check')),
    payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS maintenance_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    resident_id INTEGER NOT NULL,
    issue TEXT NOT NULL,
    priority TEXT DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high')),
    status TEXT DEFAULT 'open' CHECK(status IN ('open', 'closed')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);
`);

console.log('Schema created successfully!');
console.log('Inserting seed data...');

// Hash passwords
const adminPassword = bcrypt.hashSync('admin123', 10);
const accountantPassword = bcrypt.hashSync('accountant123', 10);
const residentPassword = bcrypt.hashSync('resident123', 10);

// Insert users
const insertUser = db.prepare('INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)');
insertUser.run('admin', adminPassword, 'admin');
insertUser.run('accountant', accountantPassword, 'accountant');
insertUser.run('resident', residentPassword, 'resident');

console.log('Default users created');

// Insert residents
const insertResident = db.prepare('INSERT OR IGNORE INTO residents (name, unit, email, phone) VALUES (?, ?, ?, ?)');
insertResident.run('John Doe', 'A-101', 'john.doe@email.com', '555-0101');
insertResident.run('Jane Smith', 'A-102', 'jane.smith@email.com', '555-0102');
insertResident.run('Bob Johnson', 'B-201', 'bob.johnson@email.com', '555-0201');
insertResident.run('Alice Williams', 'B-202', 'alice.williams@email.com', '555-0202');
insertResident.run('Charlie Brown', 'C-301', 'charlie.brown@email.com', '555-0301');

console.log('Sample residents created');

// Insert invoices
const insertInvoice = db.prepare('INSERT OR IGNORE INTO invoices (resident_id, amount, due_date, description, status) VALUES (?, ?, ?, ?, ?)');
insertInvoice.run(1, 500.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'pending');
insertInvoice.run(2, 500.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'paid');
insertInvoice.run(3, 500.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'pending');
insertInvoice.run(4, 500.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'paid');
insertInvoice.run(5, 500.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'pending');

console.log('Sample invoices created');

// Insert payments
const insertPayment = db.prepare('INSERT OR IGNORE INTO payments (invoice_id, amount, payment_method) VALUES (?, ?, ?)');
insertPayment.run(2, 500.00, 'bank_transfer');
insertPayment.run(4, 500.00, 'cash');

console.log('Sample payments created');

// Insert maintenance requests
const insertMaintenance = db.prepare('INSERT OR IGNORE INTO maintenance_requests (resident_id, issue, priority, status) VALUES (?, ?, ?, ?)');
insertMaintenance.run(1, 'Leaking faucet in kitchen', 'high', 'open');
insertMaintenance.run(2, 'Broken door lock', 'medium', 'open');
insertMaintenance.run(3, 'AC not cooling properly', 'high', 'open');
insertMaintenance.run(4, 'Light bulb replacement needed', 'low', 'closed');
insertMaintenance.run(5, 'Parking space marking faded', 'low', 'open');

console.log('Sample maintenance requests created');

db.close();
console.log('\nDatabase initialized successfully!');
console.log('Database file: ' + dbPath);
