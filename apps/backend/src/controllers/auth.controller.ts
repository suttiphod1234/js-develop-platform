import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../middleware/error.middleware';

export class AuthController {
    /**
     * Register a new user
     */
    register = asyncHandler(async (req: Request, res: Response) => {
        const { email, password, name } = req.body;

        const result = await authService.register({ email, password, name });

        res.status(201).json({
            status: 'success',
            message: 'User registered successfully',
            data: result,
        });
    });

    /**
     * Login user
     */
    login = asyncHandler(async (req: Request, res: Response) => {
        const { email, password } = req.body;

        const result = await authService.login({ email, password });

        res.json({
            status: 'success',
            message: 'Login successful',
            data: result,
        });
    });

    /**
     * Change password
     */
    changePassword = asyncHandler(async (req: any, res: Response) => {
        const { oldPassword, newPassword } = req.body;
        const userId = req.user.id;

        const result = await authService.changePassword(userId, oldPassword, newPassword);

        res.json({
            status: 'success',
            data: result,
        });
    });

    /**
     * Request password reset
     */
    requestPasswordReset = asyncHandler(async (req: Request, res: Response) => {
        const { email } = req.body;

        const result = await authService.requestPasswordReset(email);

        res.json({
            status: 'success',
            data: result,
        });
    });
}

export const authController = new AuthController();
