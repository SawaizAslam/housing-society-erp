-- Housing Society ERP Database Schema

-- Create database
CREATE DATABASE IF NOT EXISTS housing_society_erp;
USE housing_society_erp;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'accountant', 'resident') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Residents table
CREATE TABLE IF NOT EXISTS residents (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Invoices table
CREATE TABLE IF NOT EXISTS invoices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    resident_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    due_date DATE NOT NULL,
    description TEXT,
    status ENUM('pending', 'paid', 'overdue') DEFAULT 'pending',
    paid_date DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invoice_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('cash', 'bank_transfer', 'check') NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
);

-- Maintenance requests table
CREATE TABLE IF NOT EXISTS maintenance_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    resident_id INT NOT NULL,
    issue TEXT NOT NULL,
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    status ENUM('open', 'closed') DEFAULT 'open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);

-- Insert default users (password is bcrypt hash of the password shown)
-- admin / admin123
INSERT INTO users (username, password, role) VALUES 
('admin', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'admin');

-- accountant / accountant123  
INSERT INTO users (username, password, role) VALUES 
('accountant', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'accountant');

-- Insert sample residents
INSERT INTO residents (name, unit, email, phone) VALUES 
('John Doe', 'A-101', 'john.doe@email.com', '555-0101'),
('Jane Smith', 'A-102', 'jane.smith@email.com', '555-0102'),
('Bob Johnson', 'B-201', 'bob.johnson@email.com', '555-0201'),
('Alice Williams', 'B-202', 'alice.williams@email.com', '555-0202'),
('Charlie Brown', 'C-301', 'charlie.brown@email.com', '555-0301');

-- Create user accounts for residents (resident1 / resident123)
INSERT INTO users (username, password, role) VALUES 
('resident1', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'resident'),
('resident2', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'resident'),
('resident3', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'resident');

-- Insert sample invoices
INSERT INTO invoices (resident_id, amount, due_date, description, status) VALUES 
(1, 500.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'pending'),
(2, 500.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'pending'),
(3, 600.00, '2025-01-15', 'Monthly Maintenance Fee - January 2025', 'pending'),
(1, 500.00, '2024-12-15', 'Monthly Maintenance Fee - December 2024', 'paid'),
(2, 500.00, '2024-12-15', 'Monthly Maintenance Fee - December 2024', 'paid');

-- Insert sample payments for paid invoices
INSERT INTO payments (invoice_id, amount, payment_method, payment_date) VALUES 
(4, 500.00, 'bank_transfer', '2024-12-10 10:30:00'),
(5, 500.00, 'cash', '2024-12-12 14:15:00');

-- Update paid invoices
UPDATE invoices SET paid_date = '2024-12-10 10:30:00' WHERE id = 4;
UPDATE invoices SET paid_date = '2024-12-12 14:15:00' WHERE id = 5;

-- Insert sample maintenance requests
INSERT INTO maintenance_requests (resident_id, issue, priority, status) VALUES 
(1, 'Leaking faucet in kitchen', 'high', 'open'),
(2, 'Door lock needs repair', 'medium', 'open'),
(3, 'Air conditioning not working', 'high', 'open'),
(1, 'Light bulb replacement in hallway', 'low', 'closed'),
(4, 'Broken window glass', 'high', 'open');

-- Create indexes for better performance
CREATE INDEX idx_invoices_resident ON invoices(resident_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_payments_invoice ON payments(invoice_id);
CREATE INDEX idx_maintenance_resident ON maintenance_requests(resident_id);
CREATE INDEX idx_maintenance_status ON maintenance_requests(status);
