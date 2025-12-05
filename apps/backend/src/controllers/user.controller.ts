import { Response } from 'express';
import { userService } from '../services/user.service';
import { asyncHandler } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

export class UserController {
    /**
     * Get current user profile
     */
    getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;

        const user = await userService.getUserById(userId);

        res.json({
            status: 'success',
            data: { user },
        });
    });

    /**
     * Update user profile
     */
    updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { name, avatar } = req.body;

        const user = await userService.updateProfile(userId, { name, avatar });

        res.json({
            status: 'success',
            message: 'Profile updated successfully',
            data: { user },
        });
    });

    /**
     * Get user statistics
     */
    getStats = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;

        const stats = await userService.getUserStats(userId);

        res.json({
            status: 'success',
            data: { stats },
        });
    });

    /**
     * Deactivate account
     */
    deactivateAccount = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;

        const result = await userService.deactivateAccount(userId);

        res.json({
            status: 'success',
            data: result,
        });
    });

    /**
     * Delete account
     */
    deleteAccount = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;

        const result = await userService.deleteAccount(userId);

        res.json({
            status: 'success',
            data: result,
        });
    });
}

export const userController = new UserController();
