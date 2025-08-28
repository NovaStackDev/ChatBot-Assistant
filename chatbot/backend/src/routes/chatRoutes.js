import { Router } from 'express';
import { rateLimiter, sanitizeInput } from '../middlewares/security.js';
import chatController from '../controllers/chatController.js';
import errorHandler from '../middlewares/errorHandler.js';

const { asyncHandler } = errorHandler;
const router = Router();

// Chat endpoint
router.get('/', rateLimiter, sanitizeInput, asyncHandler(chatController.chat));

export default router;
