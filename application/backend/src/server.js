
import { loadAwsConfig } from './config/awsConfig.js';

const startServer = async () => {
  let pool;

  try {
    // Step 1: Retrieve configuration from AWS
    const config = await loadAwsConfig();

    // Step 2: Populate runtime environment variables
    process.env.PORT = String(config.port);
    process.env.DB_HOST = config.dbHost;
    process.env.DB_PORT = String(config.dbPort);
    process.env.DB_NAME = config.dbName;
    process.env.DB_USER = config.dbUser;
    process.env.DB_PASSWORD = config.dbPassword;
    process.env.JWT_SECRET = config.jwtSecret;
    process.env.AWS_REGION = config.awsRegion;
    process.env.S3_BUCKET_NAME = config.s3BucketName;

    // Step 3: Import application modules after configuration loads
    const [{ default: app }, { default: databasePool }, { default: initializeDatabase }] =
      await Promise.all([
        import('./app.js'),
        import('./config/database.js'),
        import('./database/initializeDatabase.js'),
      ]);

    pool = databasePool;

    // Step 4: Initialize database and create missing tables
    await initializeDatabase();

    // Step 5: Verify database connectivity
    await pool.query('SELECT 1');

    // Step 6: Start Express
    const server = app.listen(config.port, () => {
      console.log(
        `TechStore backend running in ${config.awsRegion} on port ${config.port}`
      );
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
    console.error('Unable to start TechStore backend:', error.message);

    if (pool) {
      await pool.end().catch(() => {});
    }

    process.exit(1);
  }
};

startServer();
