import { Router } from 'express';
import { PublicCategoryController } from '../../controllers/public/category.controller.js';
import { PublicKeyboardThemeController } from '../../controllers/public/keyboardTheme.controller.js';
import { PublicSyncController } from '../../controllers/public/sync.controller.js';
import { validateId } from '../../middlewares/validate.js';

const publicRouter = Router();

// GET /public/sync/status?timestamp=<ISO_TIMESTAMP>  - Lightweight check for admin changes
publicRouter.get('/sync/status', PublicSyncController.status);

// GET /public/sync?timestamp=<ISO_TIMESTAMP>         - Delta sync (only updated/deleted records)
publicRouter.get('/sync', PublicSyncController.sync);

// GET /public/categories              - List all active categories
publicRouter.get('/categories', PublicCategoryController.getAll);

// GET /public/categories/with-themes  - All active categories with their themes
publicRouter.get('/categories/with-themes', PublicCategoryController.getAllWithThemes);

// GET /public/categories/:id          - Single active category
publicRouter.get('/categories/:id', validateId('id'), PublicCategoryController.getById);

// GET /public/categories/:id/themes   - Themes for a specific category
publicRouter.get('/categories/:id/themes', validateId('id'), PublicCategoryController.getThemesByCategory);

// GET /public/keyboard-themes/search?q=keyword  - Search keyboard themes
publicRouter.get('/keyboard-themes/search', PublicKeyboardThemeController.search);

export default publicRouter;
