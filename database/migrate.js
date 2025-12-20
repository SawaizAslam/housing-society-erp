const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'housing_society.db');
const db = new Database(dbPath);

console.log('Running database migration: Add recurring invoices table...');

// Add recurring invoices table if it doesn't exist
db.exec(`
CREATE TABLE IF NOT EXISTS recurring_invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    resident_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    description TEXT,
    frequency TEXT NOT NULL CHECK(frequency IN ('monthly', 'quarterly', 'semi-annual', 'annual')),
    start_date DATE NOT NULL,
    end_date DATE,
    due_day INTEGER DEFAULT 15,
    is_active BOOLEAN DEFAULT 1,
    last_generated_date DATE,
    next_due_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);
`);

console.log('Migration completed successfully!');
db.close();
