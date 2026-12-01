import { Sequelize } from 'sequelize';
import { config } from './env.js';
import logger from '../utils/logger.js';

const buildSequelize = (rawUrl) => {
  const requiresSsl = /sslmode=require/i.test(rawUrl);
  let connectionUrl = rawUrl;

  if (requiresSsl) {
    const parsed = new URL(rawUrl);
    parsed.searchParams.delete('sslmode');
    connectionUrl = parsed.toString();
  }

  return new Sequelize(connectionUrl, {
    dialect: 'postgres',
    logging: config.isDevelopment ? (msg) => logger.debug(msg) : false,
    ...(requiresSsl && {
      dialectOptions: {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      },
    }),
    define: {
      timestamps: true,
      underscored: true,
    },
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  });
};

const sequelize = buildSequelize(config.DATABASE_URL);

/**
 * Connect to PostgreSQL and sync models
 */
export const connectDatabase = async () => {
  try {
    await sequelize.authenticate();
    logger.info('PostgreSQL connected successfully');

    // Sync all models (creates tables if they don't exist)
    await sequelize.sync({ alter: config.isDevelopment });
    logger.info('Database tables synced');

    return sequelize;
  } catch (error) {
    logger.error(`PostgreSQL connection error: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Disconnect from PostgreSQL (for graceful shutdown)
 */
export const disconnectDatabase = async () => {
  try {
    await sequelize.close();
    logger.info('PostgreSQL disconnected successfully');
  } catch (error) {
    logger.error(`PostgreSQL disconnect error: ${error.message}`);
  }
};

export { sequelize };
export default connectDatabase;
