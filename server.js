const path = require('path');
const crypto = require('crypto');
require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const PORT = Number(process.env.PORT || 3000);

const DB_CONFIG = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'amazon_clone',
    port: Number(process.env.DB_PORT || 3306)
};

let pool = null;

async function initializeDatabase() {
    const adminPool = mysql.createPool({
        host: DB_CONFIG.host,
        user: DB_CONFIG.user,
        password: DB_CONFIG.password,
        port: DB_CONFIG.port,
        waitForConnections: true,
        connectionLimit: 2,
        queueLimit: 0
    });

    try {
        await adminPool.query(`CREATE DATABASE IF NOT EXISTS \`${DB_CONFIG.database}\``);
    } finally {
        await adminPool.end();
    }

    pool = mysql.createPool({
        ...DB_CONFIG,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    });

    await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            full_name VARCHAR(120) NOT NULL,
            email VARCHAR(190) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);

    await pool.query(`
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
        )
    `);
}

app.use(express.json());
app.use(express.static(path.join(__dirname)));

const hashPassword = (password) =>
    crypto.createHash('sha256').update(String(password)).digest('hex');

app.get('/api/health', async (_req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1 AS ok');
        res.json({ status: 'ok', db: rows[0]?.ok === 1 ? 'connected' : 'unknown' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
});

app.post('/api/auth/signup', async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'name, email and password are required.' });
    }

    try {
        const [exists] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
        if (exists.length > 0) {
            return res.status(409).json({ message: 'Account with this email already exists.' });
        }

        const passwordHash = hashPassword(password);
        const [result] = await pool.query(
            'INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)',
            [String(name).trim(), String(email).trim().toLowerCase(), passwordHash]
        );

        res.status(201).json({
            message: 'Account created.',
            user: { id: result.insertId, fullName: String(name).trim(), email: String(email).trim().toLowerCase() }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'email and password are required.' });
    }

    try {
        const [rows] = await pool.query(
            'SELECT id, full_name, email, password_hash FROM users WHERE email = ? LIMIT 1',
            [String(email).trim().toLowerCase()]
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const user = rows[0];
        const passwordHash = hashPassword(password);
        if (user.password_hash !== passwordHash) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        res.json({
            message: 'Login successful.',
            user: { id: user.id, fullName: user.full_name, email: user.email }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/orders', async (req, res) => {
    const { userId } = req.query;
    try {
        const query = `
            SELECT
                id, order_id, user_id, status, created_at,
                product_title, product_img, product_price, product_qty, product_desc,
                customer_name, customer_phone, customer_address, customer_city,
                customer_state, customer_pincode, payment_method
            FROM orders
            ${userId ? 'WHERE user_id = ?' : ''}
            ORDER BY created_at DESC
        `;
        const [rows] = await pool.query(query, userId ? [Number(userId)] : []);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.post('/api/orders', async (req, res) => {
    const {
        orderId,
        userId = null,
        status = 'Placed',
        product = {},
        customer = {}
    } = req.body;

    if (!orderId || !product.title || !customer.fullName) {
        return res.status(400).json({ message: 'orderId, product.title and customer.fullName are required.' });
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO orders (
                order_id, status,
                user_id,
                product_title, product_img, product_price, product_qty, product_desc,
                customer_name, customer_phone, customer_address, customer_city, customer_state, customer_pincode, payment_method
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                orderId,
                status,
                userId ? Number(userId) : null,
                product.title || null,
                product.img || null,
                product.price || null,
                product.qty || 1,
                product.desc || null,
                customer.fullName || null,
                customer.phone || null,
                customer.address || null,
                customer.city || null,
                customer.state || null,
                customer.pincode || null,
                customer.payment || null
            ]
        );

        res.status(201).json({ id: result.insertId, message: 'Order created.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.patch('/api/orders/:orderId/status', async (req, res) => {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!status) {
        return res.status(400).json({ message: 'status is required.' });
    }

    try {
        const [result] = await pool.query(
            'UPDATE orders SET status = ? WHERE order_id = ?',
            [status, orderId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Order not found.' });
        }

        res.json({ message: 'Order status updated.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.delete('/api/orders/:orderId', async (req, res) => {
    const { orderId } = req.params;
    try {
        const [result] = await pool.query('DELETE FROM orders WHERE order_id = ?', [orderId]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Order not found.' });
        }
        res.json({ message: 'Order deleted.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/', (_req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

async function start() {
    try {
        await initializeDatabase();
        await pool.query('SELECT 1');
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        if (error && (error.code === 'ER_ACCESS_DENIED_ERROR' || error.code === 'ER_DBACCESS_DENIED_ERROR')) {
            console.error('Database access denied. Set DB_USER/DB_PASSWORD in .env (or environment variables).');
        }
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
}

start();


