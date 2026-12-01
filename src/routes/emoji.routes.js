import { Router } from 'express';
import { EmojiController } from '../controllers/emoji.controller.js';

const router = Router();

router.get('/', EmojiController.getAllOrSearch);
router.get('/:id', EmojiController.getById);
router.post('/', EmojiController.create);

export default router;
