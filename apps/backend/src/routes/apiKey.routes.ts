import { Router } from 'express';
import { apiKeyController } from '../controllers/apiKey.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import Joi from 'joi';

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/v1/api-keys:
 *   get:
 *     summary: Get all API keys for current user
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: API keys retrieved
 */
router.get('/', apiKeyController.getApiKeys);

/**
 * @swagger
 * /api/v1/api-keys:
 *   post:
 *     summary: Create new API key
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               rateLimit:
 *                 type: number
 *     responses:
 *       201:
 *         description: API key created
 */
router.post(
    '/',
    validate(Joi.object({
        name: Joi.string().required(),
        rateLimit: Joi.number().min(1).max(10000).optional()
    })),
    apiKeyController.createApiKey
);

/**
 * @swagger
 * /api/v1/api-keys/{id}:
 *   put:
 *     summary: Update API key
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               rateLimit:
 *                 type: number
 *     responses:
 *       200:
 *         description: API key updated
 */
router.put(
    '/:id',
    validate(Joi.object({
        name: Joi.string().optional(),
        rateLimit: Joi.number().min(1).max(10000).optional()
    })),
    apiKeyController.updateApiKey
);

/**
 * @swagger
 * /api/v1/api-keys/{id}/revoke:
 *   post:
 *     summary: Revoke API key
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: API key revoked
 */
router.post('/:id/revoke', apiKeyController.revokeApiKey);

/**
 * @swagger
 * /api/v1/api-keys/{id}:
 *   delete:
 *     summary: Delete API key
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: API key deleted
 */
router.delete('/:id', apiKeyController.deleteApiKey);

export default router;
