import { Router } from 'express';
import { AdminCategoryController } from '../../controllers/admin/category.controller.js';
import { validateBody, validateId } from '../../middlewares/validate.js';

const router = Router();

// POST   /admin/categories       - Create category
router.post('/', validateBody(['name']), AdminCategoryController.create);

// GET    /admin/categories       - List all categories
router.get('/', AdminCategoryController.getAll);

// GET    /admin/categories/:id   - Get single category
router.get('/:id', validateId('id'), AdminCategoryController.getById);

// PUT    /admin/categories/:id   - Update category
router.put('/:id', validateId('id'), AdminCategoryController.update);

// DELETE /admin/categories/:id   - Delete category + its emojis
router.delete('/:id', validateId('id'), AdminCategoryController.delete);

export default router;
