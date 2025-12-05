import { Router } from 'express';
import { aiController } from '../controllers/ai.controller';
import { apiKeyAuth } from '../middleware/auth.middleware';
import { aiLimiter } from '../middleware/rateLimit.middleware';
import { validate } from '../middleware/validation.middleware';
import Joi from 'joi';

const router = Router();

router.use(apiKeyAuth);
router.use(aiLimiter);

/**
 * @swagger
 * /api/v1/ai/chat:
 *   post:
 *     summary: Send chat message to AI
 *     tags: [AI]
 *     security:
 *       - apiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *             properties:
 *               message:
 *                 type: string
 *               provider:
 *                 type: string
 *                 enum: [openai, anthropic, google]
 *               model:
 *                 type: string
 *               conversationId:
 *                 type: string
 *               systemPrompt:
 *                 type: string
 *     responses:
 *       200:
 *         description: AI response
 */
router.post(
    '/chat',
    validate(Joi.object({
        message: Joi.string().required(),
        provider: Joi.string().valid('openai', 'anthropic', 'google').optional(),
        model: Joi.string().optional(),
        conversationId: Joi.string().optional(),
        systemPrompt: Joi.string().optional(),
    })),
    aiController.chat
);

/**
 * @swagger
 * /api/v1/ai/models:
 *   get:
 *     summary: Get available AI models
 *     tags: [AI]
 *     security:
 *       - apiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: provider
 *         schema:
 *           type: string
 *           enum: [openai, anthropic, google]
 *     responses:
 *       200:
 *         description: Available models
 */
router.get('/models', aiController.getModels);

/**
 * @swagger
 * /api/v1/ai/validate:
 *   post:
 *     summary: Validate provider API key
 *     tags: [AI]
 *     security:
 *       - apiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - provider
 *               - apiKey
 *             properties:
 *               provider:
 *                 type: string
 *               apiKey:
 *                 type: string
 *     responses:
 *       200:
 *         description: Validation result
 */
router.post(
    '/validate',
    validate(Joi.object({
        provider: Joi.string().required(),
        apiKey: Joi.string().required(),
    })),
    aiController.validateProvider
);

export default router;
