
import 'dotenv/config';
import mysql from 'mysql2/promise';
import pool, { rdsSslConfig } from '../config/database.js';

const initializeDatabase = async () => {
  let connection;

  try {
    const databaseName = process.env.DB_NAME || 'techstore';

    // Validate the database name before using it in SQL
    if (!/^[a-zA-Z0-9_]+$/.test(databaseName)) {
      throw new Error('Invalid database name.');
    }

    console.log('Checking database availability...');

    // Connect to MySQL without selecting a database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      ssl: rdsSslConfig,
    });

    // Create the database if it does not exist
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${databaseName}\`
       CHARACTER SET utf8mb4
       COLLATE utf8mb4_0900_ai_ci`
    );

    console.log(`Database "${databaseName}" is ready.`);

    await connection.end();
    connection = null;

    // Create tables using the existing connection pool
    console.log('Checking database tables...');

    // 1. Users
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT NOT NULL AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
        PRIMARY KEY (id),
        UNIQUE KEY email (email)
      ) ENGINE=InnoDB
        DEFAULT CHARSET=utf8mb4
        COLLATE=utf8mb4_0900_ai_ci
    `);

    // 2. Categories
    await pool.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id INT NOT NULL AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY name (name)
      ) ENGINE=InnoDB
        DEFAULT CHARSET=utf8mb4
        COLLATE=utf8mb4_0900_ai_ci
    `);

    // 3. Products
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id INT NOT NULL AUTO_INCREMENT,
        name VARCHAR(150) NOT NULL,
        category VARCHAR(100) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        image_url VARCHAR(500) DEFAULT NULL,
        stock INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        category_id INT DEFAULT NULL,
        PRIMARY KEY (id),
        KEY fk_products_category (category_id),
        CONSTRAINT fk_products_category
          FOREIGN KEY (category_id)
          REFERENCES categories(id),
        CONSTRAINT products_chk_1 CHECK (price >= 0),
        CONSTRAINT products_chk_2 CHECK (stock >= 0)
      ) ENGINE=InnoDB
        DEFAULT CHARSET=utf8mb4
        COLLATE=utf8mb4_0900_ai_ci
    `);

    // 4. Carts
    await pool.query(`
      CREATE TABLE IF NOT EXISTS carts (
        id INT NOT NULL AUTO_INCREMENT,
        user_id INT NOT NULL,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY user_id (user_id),
        CONSTRAINT carts_ibfk_1
          FOREIGN KEY (user_id)
          REFERENCES users(id)
          ON DELETE CASCADE
      ) ENGINE=InnoDB
        DEFAULT CHARSET=utf8mb4
        COLLATE=utf8mb4_0900_ai_ci
    `);

    // 5. Cart Items
    await pool.query(`
      CREATE TABLE IF NOT EXISTS cart_items (
        id INT NOT NULL AUTO_INCREMENT,
        cart_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        PRIMARY KEY (id),
        UNIQUE KEY cart_id (cart_id, product_id),
        KEY product_id (product_id),
        CONSTRAINT cart_items_ibfk_1
          FOREIGN KEY (cart_id)
          REFERENCES carts(id)
          ON DELETE CASCADE,
        CONSTRAINT cart_items_ibfk_2
          FOREIGN KEY (product_id)
          REFERENCES products(id),
        CONSTRAINT cart_items_chk_1 CHECK (quantity > 0)
      ) ENGINE=InnoDB
        DEFAULT CHARSET=utf8mb4
        COLLATE=utf8mb4_0900_ai_ci
    `);

    // 6. Orders
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT NOT NULL AUTO_INCREMENT,
        user_id INT NOT NULL,
        total_amount DECIMAL(10,2) NOT NULL,
        status ENUM(
          'pending',
          'confirmed',
          'shipped',
          'delivered',
          'cancelled'
        ) DEFAULT 'pending',
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY user_id (user_id),
        CONSTRAINT orders_ibfk_1
          FOREIGN KEY (user_id)
          REFERENCES users(id),
        CONSTRAINT orders_chk_1 CHECK (total_amount >= 0)
      ) ENGINE=InnoDB
        DEFAULT CHARSET=utf8mb4
        COLLATE=utf8mb4_0900_ai_ci
    `);

    // 7. Order Items
    await pool.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT NOT NULL AUTO_INCREMENT,
        order_id INT NOT NULL,
        product_id INT DEFAULT NULL,
        quantity INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        product_name VARCHAR(255) DEFAULT NULL,
        image_url VARCHAR(500) DEFAULT NULL,
        PRIMARY KEY (id),
        KEY order_id (order_id),
        KEY fk_order_items_product (product_id),
        CONSTRAINT fk_order_items_product
          FOREIGN KEY (product_id)
          REFERENCES products(id)
          ON DELETE SET NULL,
        CONSTRAINT order_items_ibfk_1
          FOREIGN KEY (order_id)
          REFERENCES orders(id)
          ON DELETE CASCADE,
        CONSTRAINT order_items_chk_1 CHECK (quantity > 0),
        CONSTRAINT order_items_chk_2 CHECK (price >= 0)
      ) ENGINE=InnoDB
        DEFAULT CHARSET=utf8mb4
        COLLATE=utf8mb4_0900_ai_ci
    `);

    console.log('All seven TechStore tables are ready.');
  } catch (error) {
    console.error('Database initialization failed:', error);

    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

export default initializeDatabase;
