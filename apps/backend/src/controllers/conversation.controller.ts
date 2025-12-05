import { Response } from 'express';
import { conversationService } from '../services/conversation.service';
import { asyncHandler } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

export class ConversationController {
    /**
     * Get all conversations
     */
    getConversations = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = parseInt(req.query.offset as string) || 0;

        const conversations = await conversationService.getUserConversations(
            userId,
            limit,
            offset
        );

        res.json({
            status: 'success',
            data: { conversations },
        });
    });

    /**
     * Get conversation by ID
     */
    getConversationById = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { id } = req.params;

        const conversation = await conversationService.getConversationById(userId, id);

        res.json({
            status: 'success',
            data: { conversation },
        });
    });

    /**
     * Update conversation
     */
    updateConversation = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { id } = req.params;
        const { title } = req.body;

        const conversation = await conversationService.updateConversation(
            userId,
            id,
            title
        );

        res.json({
            status: 'success',
            message: 'Conversation updated successfully',
            data: { conversation },
        });
    });

    /**
     * Delete conversation
     */
    deleteConversation = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { id } = req.params;

        const result = await conversationService.deleteConversation(userId, id);

        res.json({
            status: 'success',
            data: result,
        });
    });

    /**
     * Get conversation statistics
     */
    getConversationStats = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { id } = req.params;

        const stats = await conversationService.getConversationStats(userId, id);

        res.json({
            status: 'success',
            data: { stats },
        });
    });
}

export const conversationController = new ConversationController();
