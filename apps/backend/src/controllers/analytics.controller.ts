import { Response } from 'express';
import { analyticsService } from '../services/analytics.service';
import { asyncHandler } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

export class AnalyticsController {
    /**
     * Get user analytics
     */
    getUserAnalytics = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const days = parseInt(req.query.days as string) || 30;

        const analytics = await analyticsService.getUserAnalytics(userId, days);

        res.json({
            status: 'success',
            data: analytics,
        });
    });

    /**
     * Get platform stats (admin only)
     */
    getPlatformStats = asyncHandler(async (req: AuthRequest, res: Response) => {
        const stats = await analyticsService.getPlatformStats();

        res.json({
            status: 'success',
            data: stats,
        });
    });

    /**
     * Get top users (admin only)
     */
    getTopUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
        const limit = parseInt(req.query.limit as string) || 10;

        const users = await analyticsService.getTopUsers(limit);

        res.json({
            status: 'success',
            data: { users },
        });
    });
}

export const analyticsController = new AnalyticsController();
