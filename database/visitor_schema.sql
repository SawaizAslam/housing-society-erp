-- Visitor Management System Schema Extension
-- Housing Society ERP - Visitor Management

-- Visitor passes table
CREATE TABLE IF NOT EXISTS visitor_passes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    resident_id INT NOT NULL,
    visitor_name VARCHAR(255) NOT NULL,
    visitor_phone VARCHAR(20),
    visitor_id_type ENUM('aadhar', 'pan', 'driving_license', 'passport') NOT NULL,
    visitor_id_number VARCHAR(50) NOT NULL,
    visit_purpose TEXT NOT NULL,
    expected_duration INT DEFAULT 240, -- minutes (4 hours default)
    visit_date DATE NOT NULL,
    visit_time TIME NOT NULL,
    status ENUM('pending', 'approved', 'rejected', 'checked_in', 'checked_out', 'expired') DEFAULT 'pending',
    approved_by INT NULL,
    approved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_resident_id (resident_id),
    INDEX idx_visit_date (visit_date),
    INDEX idx_status (status)
);

-- Visitor entry/exit logs table
CREATE TABLE IF NOT EXISTS visitor_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    pass_id INT NOT NULL,
    entry_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    exit_time TIMESTAMP NULL,
    entry_by INT NULL, -- Security guard who logged entry
    exit_by INT NULL, -- Security guard who logged exit
    entry_notes TEXT,
    exit_notes TEXT,
    photo_path VARCHAR(500) NULL,
    FOREIGN KEY (pass_id) REFERENCES visitor_passes(id) ON DELETE CASCADE,
    FOREIGN KEY (entry_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (exit_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_pass_id (pass_id),
    INDEX idx_entry_time (entry_time),
    INDEX idx_exit_time (exit_time)
);

-- Visitor access areas table (for tracking where visitors can go)
CREATE TABLE IF NOT EXISTS visitor_access_areas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    pass_id INT NOT NULL,
    area_name VARCHAR(255) NOT NULL, -- e.g., "Clubhouse", "Gym", "Pool"
    area_type ENUM('building', 'amenity', 'common_area') NOT NULL,
    access_granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    access_granted_by INT NULL,
    FOREIGN KEY (pass_id) REFERENCES visitor_passes(id) ON DELETE CASCADE,
    FOREIGN KEY (access_granted_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Insert sample visitor data
INSERT INTO visitor_passes (resident_id, visitor_name, visitor_phone, visitor_id_type, visitor_id_number, visit_purpose, visit_date, visit_time, status) VALUES 
(1, 'Priya Sharma', '9876543210', 'aadhar', '1234-5678-9012', 'Family Visit', '2025-12-16', '14:00:00', 'pending'),
(2, 'Rahul Gupta', '8765432109', 'pan', 'ABCDE1234F', 'Business Meeting', '2025-12-16', '10:30:00', 'approved'),
(3, 'Maria Rodriguez', '7654321098', 'passport', 'P12345678', 'Friend Visit', '2025-12-16', '16:00:00', 'pending');

-- Sample visitor log entries
INSERT INTO visitor_logs (pass_id, entry_time, entry_by, entry_notes) VALUES 
(2, '2025-12-16 10:25:00', 1, 'Visitor arrived 5 minutes early'),
(2, '2025-12-16 12:45:00', 1, 'Visitor exited after meeting');

-- Add indexes for better performance
CREATE INDEX idx_visitor_phone ON visitor_passes(visitor_phone);
CREATE INDEX idx_visitor_id_number ON visitor_passes(visitor_id_number);
CREATE INDEX idx_visit_date_time ON visitor_passes(visit_date, visit_time);
