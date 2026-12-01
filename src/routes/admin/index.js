import { Router } from 'express';
import { adminAuth } from '../../middlewares/adminAuth.js';
import adminCategoryRoutes from './category.routes.js';
import adminKeyboardThemeRoutes from './keyboardTheme.routes.js';

const adminRouter = Router();

// Apply admin auth to all admin routes
adminRouter.use(adminAuth);

// Mount admin feature routes
adminRouter.use('/categories', adminCategoryRoutes);
adminRouter.use('/keyboard-themes', adminKeyboardThemeRoutes);

export default adminRouter;
