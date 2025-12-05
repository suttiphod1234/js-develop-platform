import { Router } from 'express';
import { ragController } from '../controllers/rag.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import Joi from 'joi';

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/v1/rag/documents:
 *   post:
 *     summary: Add document to knowledge base
 *     tags: [RAG]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *               metadata:
 *                 type: object
 *     responses:
 *       201:
 *         description: Document added successfully
 */
router.post(
    '/documents',
    validate(Joi.object({
        content: Joi.string().required(),
        metadata: Joi.object().optional(),
    })),
    ragController.addDocument
);

/**
 * @swagger
 * /api/v1/rag/search:
 *   post:
 *     summary: Search knowledge base
 *     tags: [RAG]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - query
 *             properties:
 *               query:
 *                 type: string
 *               topK:
 *                 type: number
 *     responses:
 *       200:
 *         description: Search results
 */
router.post(
    '/search',
    validate(Joi.object({
        query: Joi.string().required(),
        topK: Joi.number().min(1).max(20).optional(),
    })),
    ragController.search
);

/**
 * @swagger
 * /api/v1/rag/generate:
 *   post:
 *     summary: Generate AI response with RAG
 *     tags: [RAG]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - query
 *             properties:
 *               query:
 *                 type: string
 *               provider:
 *                 type: string
 *               model:
 *                 type: string
 *               topK:
 *                 type: number
 *               systemPrompt:
 *                 type: string
 *     responses:
 *       200:
 *         description: AI response with context
 */
router.post(
    '/generate',
    validate(Joi.object({
        query: Joi.string().required(),
        provider: Joi.string().valid('openai', 'anthropic', 'google').optional(),
        model: Joi.string().optional(),
        topK: Joi.number().min(1).max(10).optional(),
        systemPrompt: Joi.string().optional(),
    })),
    ragController.generateWithRAG
);

/**
 * @swagger
 * /api/v1/rag/documents:
 *   delete:
 *     summary: Delete all documents
 *     tags: [RAG]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Documents deleted
 */
router.delete('/documents', ragController.deleteDocuments);

/**
 * @swagger
 * /api/v1/rag/stats:
 *   get:
 *     summary: Get knowledge base stats
 *     tags: [RAG]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Knowledge base statistics
 */
router.get('/stats', ragController.getStats);

export default router;
