import { Router } from 'express';
import healthRoutes from './health.routes.js';
import emojiRoutes from './emoji.routes.js';
import aiEmojiRoutes from './aiEmoji.routes.js';
import adminRouter from './admin/index.js';
import publicRouter from './public/index.js';

const apiRouter = Router();

// Mount individual feature routes
apiRouter.use('/health', healthRoutes);
apiRouter.use('/emojis', emojiRoutes);
apiRouter.use('/ai-emojis', aiEmojiRoutes);

// Admin routes (protected with API key)
apiRouter.use('/admin', adminRouter);

// Public routes (no auth required)
apiRouter.use('/public', publicRouter);

export default apiRouter;
