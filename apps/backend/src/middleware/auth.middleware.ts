import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './error.middleware';
import { apiKeyService } from '../services/apiKey.service';

export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
    };
    apiKey?: {
        apiKeyId: string;
        userId: string;
        rateLimit: number;
    };
}

export const authenticate = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');

        if (!token) {
            throw new AppError('Authentication required', 401);
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
            id: string;
            email: string;
        };

        req.user = decoded;
        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            next(new AppError('Invalid token', 401));
        } else {
            next(error);
        }
    }
};

export const apiKeyAuth = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const apiKey = req.headers['x-api-key'] as string;

        if (!apiKey) {
            throw new AppError('API key required', 401);
        }

        // Validate API key using service
        const validatedKey = await apiKeyService.validateApiKey(apiKey);

        req.apiKey = validatedKey;
        next();
    } catch (error) {
        next(error);
    }
};
