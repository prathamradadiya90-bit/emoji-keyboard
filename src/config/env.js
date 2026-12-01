import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 3000,
  HOST: process.env.HOST || '0.0.0.0',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  API_PREFIX: process.env.API_PREFIX || '/api/v1',
  DATABASE_URL: process.env.DATABASE_URL || 'postgres://localhost:5432/emoji_keyword',
  ADMIN_API_KEY: process.env.ADMIN_API_KEY || 'default-admin-key-change-me',
  REPLICATE_API_TOKEN: process.env.REPLICATE_API_TOKEN || '',
  REPLICATE_MODEL: process.env.REPLICATE_MODEL || '',
  REPLICATE_STICKER_MAKER_MODEL: process.env.REPLICATE_STICKER_MAKER_MODEL || '',
  REPLICATE_FACETOMANY_MODEL: process.env.REPLICATE_FACETOMANY_MODEL || '',
  REPLICATE_FLUX_MODEL: process.env.REPLICATE_FLUX_MODEL || '',
  REPLICATE_REMOVE_BACKGROUND_MODEL: process.env.REPLICATE_REMOVE_BACKGROUND_MODEL || '',
  S3_BUCKET_NAME: process.env.S3_BUCKET_NAME || '',
  S3_BUCKET_REGION: process.env.S3_BUCKET_REGION || '',
  S3_AWS_ACCESS_KEY: process.env.S3_AWS_ACCESS_KEY || '',
  S3_AWS_SECRET_KEY: process.env.S3_AWS_SECRET_KEY || '',
  S3_BUCKET_URL: process.env.S3_BUCKET_URL || '',
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV !== 'production',
};

export const config = Object.freeze(env);
export default config;
