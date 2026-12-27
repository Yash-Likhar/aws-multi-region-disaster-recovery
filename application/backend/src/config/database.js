import 'dotenv/config';
import mysql from 'mysql2/promise';
import fs from 'fs';

export const rdsSslConfig = {
  ca: fs.readFileSync(new URL('../../certs/global-bundle.pem', import.meta.url)),
};

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: rdsSslConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
});

export default pool;
