import { Router } from 'express';
import { analyticsController } from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/v1/analytics/user:
 *   get:
 *     summary: Get user analytics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 30
 *     responses:
 *       200:
 *         description: User analytics
 */
router.get('/user', analyticsController.getUserAnalytics);

/**
 * @swagger
 * /api/v1/analytics/platform:
 *   get:
 *     summary: Get platform statistics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Platform statistics
 */
router.get('/platform', analyticsController.getPlatformStats);

/**
 * @swagger
 * /api/v1/analytics/top-users:
 *   get:
 *     summary: Get top users
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Top users
 */
router.get('/top-users', analyticsController.getTopUsers);

export default router;
