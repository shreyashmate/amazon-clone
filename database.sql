-- Create database
CREATE DATABASE IF NOT EXISTS amazon_clone;
USE amazon_clone;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table for checkout/admin panel
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(40) NOT NULL UNIQUE,
    user_id INT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Placed',

    product_title VARCHAR(255) NOT NULL,
    product_img VARCHAR(255) DEFAULT NULL,
    product_price VARCHAR(50) DEFAULT NULL,
    product_qty INT NOT NULL DEFAULT 1,
    product_desc TEXT,

    customer_name VARCHAR(120) NOT NULL,
    customer_phone VARCHAR(30) DEFAULT NULL,
    customer_address VARCHAR(255) DEFAULT NULL,
    customer_city VARCHAR(80) DEFAULT NULL,
    customer_state VARCHAR(80) DEFAULT NULL,
    customer_pincode VARCHAR(20) DEFAULT NULL,
    payment_method VARCHAR(50) DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_orders_user_id (user_id),
    INDEX idx_orders_created_at (created_at)
);

-- If your orders table already exists from an older setup, run these manually once:
-- ALTER TABLE orders ADD COLUMN user_id INT NULL AFTER order_id;
-- CREATE INDEX idx_orders_user_id ON orders(user_id);
-- CREATE INDEX idx_orders_created_at ON orders(created_at);
