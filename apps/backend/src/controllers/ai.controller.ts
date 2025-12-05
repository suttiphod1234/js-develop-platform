import { Response } from 'express';
import { aiService } from '../services/ai.service';
import { asyncHandler } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

export class AIController {
    /**
     * Send chat message to AI
     */
    chat = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.apiKey!.userId;
        const { message, provider, model, conversationId, systemPrompt } = req.body;

        const result = await aiService.chat(userId, {
            message,
            provider,
            model,
            conversationId,
            systemPrompt,
        });

        res.json({
            status: 'success',
            data: result,
        });
    });

    /**
     * Get available AI models
     */
    getModels = asyncHandler(async (req: AuthRequest, res: Response) => {
        const { provider } = req.query;

        const models = await aiService.getAvailableModels(provider as string);

        res.json({
            status: 'success',
            data: { models },
        });
    });

    /**
     * Validate provider API key
     */
    validateProvider = asyncHandler(async (req: AuthRequest, res: Response) => {
        const { provider, apiKey } = req.body;

        const isValid = await aiService.validateProvider(provider, apiKey);

        res.json({
            status: 'success',
            data: { valid: isValid },
        });
    });
}

export const aiController = new AIController();
