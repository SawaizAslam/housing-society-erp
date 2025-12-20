-- Visitor Management System Schema Extension
-- Housing Society ERP - Visitor Management (SQLite Compatible)

-- Visitor passes table
CREATE TABLE IF NOT EXISTS visitor_passes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    resident_id INTEGER NOT NULL,
    visitor_name TEXT NOT NULL,
    visitor_phone TEXT,
    visitor_id_type TEXT NOT NULL CHECK(visitor_id_type IN ('aadhar', 'pan', 'driving_license', 'passport')),
    visitor_id_number TEXT NOT NULL,
    visit_purpose TEXT NOT NULL,
    expected_duration INTEGER DEFAULT 240, -- minutes (4 hours default)
    visit_date DATE NOT NULL,
    visit_time TIME NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected', 'checked_in', 'checked_out', 'expired')),
    approved_by INTEGER NULL,
    approved_at DATETIME NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Visitor entry/exit logs table
CREATE TABLE IF NOT EXISTS visitor_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pass_id INTEGER NOT NULL,
    entry_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    exit_time DATETIME NULL,
    entry_by INTEGER NULL, -- Security guard who logged entry
    exit_by INTEGER NULL, -- Security guard who logged exit
    entry_notes TEXT,
    exit_notes TEXT,
    photo_path TEXT NULL,
    FOREIGN KEY (pass_id) REFERENCES visitor_passes(id) ON DELETE CASCADE,
    FOREIGN KEY (entry_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (exit_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Visitor access areas table (for tracking where visitors can go)
CREATE TABLE IF NOT EXISTS visitor_access_areas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pass_id INTEGER NOT NULL,
    area_name TEXT NOT NULL, -- e.g., "Clubhouse", "Gym", "Pool"
    area_type TEXT NOT NULL CHECK(area_type IN ('building', 'amenity', 'common_area')),
    access_granted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    access_granted_by INTEGER NULL,
    FOREIGN KEY (pass_id) REFERENCES visitor_passes(id) ON DELETE CASCADE,
    FOREIGN KEY (access_granted_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_visitor_passes_resident_id ON visitor_passes(resident_id);
CREATE INDEX IF NOT EXISTS idx_visitor_passes_visit_date ON visitor_passes(visit_date);
CREATE INDEX IF NOT EXISTS idx_visitor_passes_status ON visitor_passes(status);
CREATE INDEX IF NOT EXISTS idx_visitor_passes_phone ON visitor_passes(visitor_phone);
CREATE INDEX IF NOT EXISTS idx_visitor_passes_id_number ON visitor_passes(visitor_id_number);
CREATE INDEX IF NOT EXISTS idx_visitor_passes_date_time ON visitor_passes(visit_date, visit_time);

CREATE INDEX IF NOT EXISTS idx_visitor_logs_pass_id ON visitor_logs(pass_id);
CREATE INDEX IF NOT EXISTS idx_visitor_logs_entry_time ON visitor_logs(entry_time);
CREATE INDEX IF NOT EXISTS idx_visitor_logs_exit_time ON visitor_logs(exit_time);

-- Insert sample visitor data
INSERT OR IGNORE INTO visitor_passes (resident_id, visitor_name, visitor_phone, visitor_id_type, visitor_id_number, visit_purpose, visit_date, visit_time, status) VALUES 
(1, 'Priya Sharma', '9876543210', 'aadhar', '1234-5678-9012', 'Family Visit', '2025-12-16', '14:00:00', 'pending'),
(2, 'Rahul Gupta', '8765432109', 'pan', 'ABCDE1234F', 'Business Meeting', '2025-12-16', '10:30:00', 'approved'),
(3, 'Maria Rodriguez', '7654321098', 'passport', 'P12345678', 'Friend Visit', '2025-12-16', '16:00:00', 'pending');

-- Sample visitor log entries
INSERT OR IGNORE INTO visitor_logs (pass_id, entry_time, entry_by, entry_notes) VALUES 
(2, '2025-12-16 10:25:00', 1, 'Visitor arrived 5 minutes early'),
(2, '2025-12-16 12:45:00', 1, 'Visitor exited after meeting');

-- Sample access areas
INSERT OR IGNORE INTO visitor_access_areas (pass_id, area_name, area_type, access_granted_by) VALUES 
(1, 'Main Building', 'building', 1),
(2, 'Clubhouse', 'amenity', 1),
(3, 'Gym', 'amenity', 1);

-- Update visitor status for sample logs
UPDATE visitor_passes SET status = 'checked_out' WHERE id = 2;
