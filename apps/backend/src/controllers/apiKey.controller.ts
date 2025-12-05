import { Response } from 'express';
import { apiKeyService } from '../services/apiKey.service';
import { asyncHandler } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

export class ApiKeyController {
    /**
     * Get all API keys for current user
     */
    getApiKeys = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;

        const apiKeys = await apiKeyService.getUserApiKeys(userId);

        res.json({
            status: 'success',
            data: { apiKeys },
        });
    });

    /**
     * Create new API key
     */
    createApiKey = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { name, rateLimit } = req.body;

        const apiKey = await apiKeyService.createApiKey(userId, name, rateLimit);

        res.status(201).json({
            status: 'success',
            message: 'API key created successfully',
            data: { apiKey },
        });
    });

    /**
     * Update API key
     */
    updateApiKey = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { id } = req.params;
        const { name, rateLimit } = req.body;

        const apiKey = await apiKeyService.updateApiKey(userId, id, { name, rateLimit });

        res.json({
            status: 'success',
            message: 'API key updated successfully',
            data: { apiKey },
        });
    });

    /**
     * Revoke API key
     */
    revokeApiKey = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { id } = req.params;

        const result = await apiKeyService.revokeApiKey(userId, id);

        res.json({
            status: 'success',
            data: result,
        });
    });

    /**
     * Delete API key
     */
    deleteApiKey = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { id } = req.params;

        const result = await apiKeyService.deleteApiKey(userId, id);

        res.json({
            status: 'success',
            data: result,
        });
    });
}

export const apiKeyController = new ApiKeyController();
