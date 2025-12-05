import { prisma } from 'database';
import { AppError } from '../middleware/error.middleware';

export class ConversationService {
    /**
     * Get all conversations for a user
     */
    async getUserConversations(userId: string, limit = 50, offset = 0) {
        const conversations = await prisma.conversation.findMany({
            where: { userId },
            include: {
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1, // Last message for preview
                },
                _count: {
                    select: { messages: true },
                },
            },
            orderBy: { updatedAt: 'desc' },
            take: limit,
            skip: offset,
        });

        return conversations.map((conv) => ({
            id: conv.id,
            title: conv.title,
            provider: conv.provider,
            model: conv.model,
            messageCount: conv._count.messages,
            lastMessage: conv.messages[0]?.content.substring(0, 100),
            createdAt: conv.createdAt,
            updatedAt: conv.updatedAt,
        }));
    }

    /**
     * Get conversation by ID
     */
    async getConversationById(userId: string, conversationId: string) {
        const conversation = await prisma.conversation.findFirst({
            where: {
                id: conversationId,
                userId,
            },
            include: {
                messages: {
                    orderBy: { createdAt: 'asc' },
                },
            },
        });

        if (!conversation) {
            throw new AppError('Conversation not found', 404);
        }

        return conversation;
    }

    /**
     * Update conversation title
     */
    async updateConversation(userId: string, conversationId: string, title: string) {
        const conversation = await prisma.conversation.findFirst({
            where: {
                id: conversationId,
                userId,
            },
        });

        if (!conversation) {
            throw new AppError('Conversation not found', 404);
        }

        return await prisma.conversation.update({
            where: { id: conversationId },
            data: { title },
        });
    }

    /**
     * Delete conversation
     */
    async deleteConversation(userId: string, conversationId: string) {
        const conversation = await prisma.conversation.findFirst({
            where: {
                id: conversationId,
                userId,
            },
        });

        if (!conversation) {
            throw new AppError('Conversation not found', 404);
        }

        await prisma.conversation.delete({
            where: { id: conversationId },
        });

        return { message: 'Conversation deleted successfully' };
    }

    /**
     * Get conversation statistics
     */
    async getConversationStats(userId: string, conversationId: string) {
        const conversation = await prisma.conversation.findFirst({
            where: {
                id: conversationId,
                userId,
            },
            include: {
                messages: {
                    select: {
                        tokens: true,
                    },
                },
            },
        });

        if (!conversation) {
            throw new AppError('Conversation not found', 404);
        }

        const totalTokens = conversation.messages.reduce(
            (sum, msg) => sum + (msg.tokens || 0),
            0
        );

        return {
            messageCount: conversation.messages.length,
            totalTokens,
            provider: conversation.provider,
            model: conversation.model,
            createdAt: conversation.createdAt,
        };
    }
}

export const conversationService = new ConversationService();
