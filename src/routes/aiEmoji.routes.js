import { Router } from 'express';
import { AiEmojiController } from '../controllers/aiEmoji.controller.js';
import { uploadImageMiddleware } from '../middlewares/upload.js';
import { validateBody, validateId } from '../middlewares/validate.js';

const router = Router();

// AI Generation
router.post('/create', AiEmojiController.createTextEmoji);
router.post('/create-face', uploadImageMiddleware, AiEmojiController.createFaceEmoji);
router.post('/create-flux', AiEmojiController.createFluxEmoji);

// Retrieval
router.get('/public', AiEmojiController.getPublicEmojis);
router.get('/user/:uid', AiEmojiController.getUserEmojis);

// Management
router.get('/favorites/:uid', AiEmojiController.getFavorites);
router.patch('/favorite', AiEmojiController.toggleFavorite);
router.patch('/privacy', AiEmojiController.updatePrivacy);
router.patch('/uid', validateBody(['oldUid', 'newUid']), AiEmojiController.updateUid);
router.delete('/:id', validateId('id'), AiEmojiController.deleteEmoji);

// Installed Emoji Packages
router.post('/packages', AiEmojiController.savePackage);
router.get('/packages/:uid', AiEmojiController.getPackages);

export default router;
