const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config();

class DatabaseConnection {
    constructor() {
        if (DatabaseConnection.instance) {
            return DatabaseConnection.instance;
        }
        
        const dbPath = path.join(__dirname, '..', '..', 'database', 'housing_society.db');
        this.db = new Database(dbPath);
        this.db.pragma('journal_mode = WAL');
        
        DatabaseConnection.instance = this;
    }
    
    async query(sql, params = []) {
        try {
            // Convert MySQL syntax to SQLite if needed
            sql = sql.replace(/\?/g, () => '?');
            
            if (sql.trim().toUpperCase().startsWith('SELECT')) {
                const stmt = this.db.prepare(sql);
                return stmt.all(...params);
            } else if (sql.trim().toUpperCase().startsWith('INSERT')) {
                const stmt = this.db.prepare(sql);
                const result = stmt.run(...params);
                return { insertId: result.lastInsertRowid };
            } else {
                const stmt = this.db.prepare(sql);
                stmt.run(...params);
                return [];
            }
        } catch (error) {
            console.error('Database query error:', error);
            throw error;
        }
    }
    
    async getConnection() {
        // Return a mock connection object for transaction support
        return {
            query: async (sql, params) => {
                return this.query(sql, params);
            },
            beginTransaction: async () => {
                this.db.prepare('BEGIN TRANSACTION').run();
            },
            commit: async () => {
                this.db.prepare('COMMIT').run();
            },
            rollback: async () => {
                this.db.prepare('ROLLBACK').run();
            },
            release: () => {
                // No-op for SQLite
            }
        };
    }
}

module.exports = new DatabaseConnection();
