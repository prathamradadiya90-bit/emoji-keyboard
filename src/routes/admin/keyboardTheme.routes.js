import { Router } from 'express';
import { AdminKeyboardThemeController } from '../../controllers/admin/keyboardTheme.controller.js';
import { validateBody, validateId } from '../../middlewares/validate.js';

const router = Router();

// POST   /admin/keyboard-themes        - Create keyboard theme
router.post('/', validateBody(['name', 'categoryId']), AdminKeyboardThemeController.create);

// POST   /admin/keyboard-themes/bulk   - Bulk create keyboard themes
router.post('/bulk', AdminKeyboardThemeController.bulkCreate);

// GET    /admin/keyboard-themes        - List all keyboard themes
router.get('/', AdminKeyboardThemeController.getAll);

// GET    /admin/keyboard-themes/:id    - Get single keyboard theme
router.get('/:id', validateId('id'), AdminKeyboardThemeController.getById);

// PUT    /admin/keyboard-themes/:id    - Update keyboard theme
router.put('/:id', validateId('id'), AdminKeyboardThemeController.update);

// DELETE /admin/keyboard-themes/:id    - Delete keyboard theme
router.delete('/:id', validateId('id'), AdminKeyboardThemeController.delete);

export default router;
