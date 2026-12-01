import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { config } from './config/env.js';
import apiRouter from './routes/index.js';
import { notFoundHandler } from './middlewares/notFoundHandler.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

// Security HTTP headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: config.CORS_ORIGIN,
    credentials: true,
  })
);

// Body parsing
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// HTTP request logging (only active in development or test)
if (config.NODE_ENV !== 'test') {
  app.use(morgan(config.isDevelopment ? 'dev' : 'combined'));
}

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Emoji Keyword API',
    status: 'online',
    version: '1.0.0',
    documentation: `${config.API_PREFIX}`,
    endpoints: {
      health: `${config.API_PREFIX}/health`,
      emojis: `${config.API_PREFIX}/emojis`,
      aiEmojis: `${config.API_PREFIX}/ai-emojis`,
      admin: {
        categories: `${config.API_PREFIX}/admin/categories`,
        keyboardThemes: `${config.API_PREFIX}/admin/keyboard-themes`,
      },
      public: {
        syncStatus: `${config.API_PREFIX}/public/sync/status?timestamp=<ISO_TIMESTAMP>`,
        sync: `${config.API_PREFIX}/public/sync?timestamp=<ISO_TIMESTAMP>`,
        categories: `${config.API_PREFIX}/public/categories`,
        categoriesWithThemes: `${config.API_PREFIX}/public/categories/with-themes`,
        themeSearch: `${config.API_PREFIX}/public/keyboard-themes/search?q=neon`,
      },
    },
  });
});

// Mount modular API routes
app.use(config.API_PREFIX, apiRouter);

// 404 Handler for undefined routes
app.use(notFoundHandler);

// Centralized error handling
app.use(errorHandler);

export default app;
