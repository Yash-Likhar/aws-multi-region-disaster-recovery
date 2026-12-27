
import app from './app.js';
import pool from './config/database.js';
import initializeDatabase from './database/initializeDatabase.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Step 1: Initialize database and create missing tables
    await initializeDatabase();

    // Step 2: Verify database connectivity
    await pool.query('SELECT 1');

    // Step 3: Start Express only after database initialization
    const server = app.listen(PORT, () => {
      console.log(`TechStore backend running on port ${PORT}`);
    });

    // Graceful shutdown
    let isShuttingDown = false;

    const shutdown = async () => {
      if (isShuttingDown) return;

      isShuttingDown = true;

      console.log('Shutting down TechStore backend...');

      server.close(async () => {
        try {
          await pool.end();
          console.log('Server and database connections closed.');
          process.exit(0);
        } catch (error) {
          console.error('Error during shutdown:', error);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

  } catch (error) {
    console.error('Unable to start TechStore backend:', error);

    await pool.end();
    process.exit(1);
  }
};

startServer();
