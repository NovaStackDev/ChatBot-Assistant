import express from 'express';
import { healthCheck } from '../controllers/healthController.js';
import errorHandler from '../middlewares/errorHandler.js';

const { asyncHandler } = errorHandler;
const router = express.Router();

/**
 * @route   GET /
 * @desc    Health check endpoint
 * @access  Public
 */
router.get('/', asyncHandler(healthCheck));

export { router as default };
