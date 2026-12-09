-- Ba's doanianCustomers table, renamed for Schema Labs. Columns are exactly as in the spec.
CREATE TABLE IF NOT EXISTS schemaLabsCustomers (
    customer_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    userName VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    company_website VARCHAR(255) NOT NULL,
    requirements TEXT NOT NULL,
    contactInfo VARCHAR(255) NOT NULL,
    app_category VARCHAR(100) NULL,
    detailed_requirements LONGTEXT NULL,
    notes TEXT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'Pending',
    createddatetimestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_date_timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
