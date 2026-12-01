import app from './app.js';
import { config } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
// Import models to register associations before sync
import './models/index.js';
import logger from './utils/logger.js';

// Connect to PostgreSQL, then start the server
const startServer = async () => {
  await connectDatabase();

  const server = app.listen(config.PORT, config.HOST, () => {
    logger.info(`Server running in ${config.NODE_ENV} mode at http://${config.HOST}:${config.PORT}`);
    logger.info(`API Base URL: http://${config.HOST}:${config.PORT}${config.API_PREFIX}`);
    logger.info(`Admin API: http://${config.HOST}:${config.PORT}${config.API_PREFIX}/admin`);
    logger.info(`Public API: http://${config.HOST}:${config.PORT}${config.API_PREFIX}/public`);
  });

  // Graceful shutdown handling
  const gracefulShutdown = async (signal) => {
    logger.info(`Received ${signal}. Starting graceful shutdown...`);

    server.close(async () => {
      await disconnectDatabase();
      logger.info('HTTP server closed successfully. Process exiting.');
      process.exit(0);
    });

    // Force close after 10 seconds if connections refuse to close
    setTimeout(() => {
      logger.error('Forced shutdown due to timeout closing open connections.');
      process.exit(1);
    }, 10000).unref();
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  // Process-level error handling
  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Promise Rejection:', reason);
  });

  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
  });
};

startServer();
