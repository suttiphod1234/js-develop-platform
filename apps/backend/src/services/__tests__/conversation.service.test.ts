import { prisma } from 'database';

// Mock dependencies
jest.mock('database', () => ({
    prisma: {
        conversation: {
            findMany: jest.fn(),
            findFirst: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        },
    },
}));

// Import after mocks
import { conversationService } from '../conversation.service';

describe('ConversationService', () => {
    const mockPrisma = prisma as any;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getUserConversations', () => {
        it('should get all conversations for a user', async () => {
            const mockConversations = [
                {
                    id: 'conv-1',
                    title: 'Test Conversation 1',
                    provider: 'openai',
                    model: 'gpt-3.5-turbo',
                    messages: [{ content: 'Hello, how are you?' }],
                    _count: { messages: 5 },
                    createdAt: new Date(),
                    updatedAt: new Date(),
                },
                {
                    id: 'conv-2',
                    title: 'Test Conversation 2',
                    provider: 'anthropic',
                    model: 'claude-2',
                    messages: [{ content: 'What is AI?' }],
                    _count: { messages: 3 },
                    createdAt: new Date(),
                    updatedAt: new Date(),
                },
            ];

            mockPrisma.conversation.findMany.mockResolvedValue(mockConversations);

            const result = await conversationService.getUserConversations('user-123');

            expect(mockPrisma.conversation.findMany).toHaveBeenCalledWith({
                where: { userId: 'user-123' },
                include: expect.any(Object),
                orderBy: { updatedAt: 'desc' },
                take: 50,
                skip: 0,
            });
            expect(result).toHaveLength(2);
            expect(result[0]).toHaveProperty('id', 'conv-1');
            expect(result[0]).toHaveProperty('messageCount', 5);
        });

        it('should support pagination', async () => {
            mockPrisma.conversation.findMany.mockResolvedValue([]);

            await conversationService.getUserConversations('user-123', 10, 20);

            expect(mockPrisma.conversation.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    take: 10,
                    skip: 20,
                })
            );
        });
    });

    describe('getConversationById', () => {
        it('should get conversation by ID', async () => {
            const mockConversation = {
                id: 'conv-123',
                title: 'Test Conversation',
                provider: 'openai',
                model: 'gpt-4',
                userId: 'user-123',
                messages: [
                    { id: 'msg-1', role: 'user', content: 'Hello' },
                    { id: 'msg-2', role: 'assistant', content: 'Hi there!' },
                ],
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            mockPrisma.conversation.findFirst.mockResolvedValue(mockConversation);

            const result = await conversationService.getConversationById(
                'user-123',
                'conv-123'
            );

            expect(mockPrisma.conversation.findFirst).toHaveBeenCalledWith({
                where: {
                    id: 'conv-123',
                    userId: 'user-123',
                },
                include: {
                    messages: {
                        orderBy: { createdAt: 'asc' },
                    },
                },
            });
            expect(result).toEqual(mockConversation);
        });

        it('should throw error if conversation not found', async () => {
            mockPrisma.conversation.findFirst.mockResolvedValue(null);

            await expect(
                conversationService.getConversationById('user-123', 'invalid-id')
            ).rejects.toThrow('Conversation not found');
        });
    });

    describe('updateConversation', () => {
        it('should successfully update conversation title', async () => {
            const mockConversation = {
                id: 'conv-123',
                userId: 'user-123',
                title: 'Old Title',
            };

            const updatedConversation = {
                ...mockConversation,
                title: 'New Title',
            };

            mockPrisma.conversation.findFirst.mockResolvedValue(mockConversation);
            mockPrisma.conversation.update.mockResolvedValue(updatedConversation);

            const result = await conversationService.updateConversation(
                'user-123',
                'conv-123',
                'New Title'
            );

            expect(mockPrisma.conversation.update).toHaveBeenCalledWith({
                where: { id: 'conv-123' },
                data: { title: 'New Title' },
            });
            expect(result).toHaveProperty('title', 'New Title');
        });

        it('should throw error if conversation not found', async () => {
            mockPrisma.conversation.findFirst.mockResolvedValue(null);

            await expect(
                conversationService.updateConversation('user-123', 'invalid-id', 'New Title')
            ).rejects.toThrow('Conversation not found');
        });
    });

    describe('deleteConversation', () => {
        it('should successfully delete conversation', async () => {
            const mockConversation = {
                id: 'conv-123',
                userId: 'user-123',
            };

            mockPrisma.conversation.findFirst.mockResolvedValue(mockConversation);
            mockPrisma.conversation.delete.mockResolvedValue(mockConversation);

            const result = await conversationService.deleteConversation('user-123', 'conv-123');

            expect(mockPrisma.conversation.delete).toHaveBeenCalledWith({
                where: { id: 'conv-123' },
            });
            expect(result).toEqual({ message: 'Conversation deleted successfully' });
        });

        it('should throw error if conversation not found', async () => {
            mockPrisma.conversation.findFirst.mockResolvedValue(null);

            await expect(
                conversationService.deleteConversation('user-123', 'invalid-id')
            ).rejects.toThrow('Conversation not found');
        });
    });

    describe('getConversationStats', () => {
        it('should get conversation statistics', async () => {
            const mockConversation = {
                id: 'conv-123',
                userId: 'user-123',
                provider: 'openai',
                model: 'gpt-4',
                messages: [
                    { tokens: 100 },
                    { tokens: 150 },
                    { tokens: 200 },
                ],
                createdAt: new Date(),
            };

            mockPrisma.conversation.findFirst.mockResolvedValue(mockConversation);

            const result = await conversationService.getConversationStats(
                'user-123',
                'conv-123'
            );

            expect(result).toHaveProperty('messageCount', 3);
            expect(result).toHaveProperty('totalTokens', 450);
            expect(result).toHaveProperty('provider', 'openai');
            expect(result).toHaveProperty('model', 'gpt-4');
        });

        it('should handle messages with null tokens', async () => {
            const mockConversation = {
                id: 'conv-123',
                userId: 'user-123',
                provider: 'openai',
                model: 'gpt-4',
                messages: [
                    { tokens: 100 },
                    { tokens: null },
                    { tokens: 200 },
                ],
                createdAt: new Date(),
            };

            mockPrisma.conversation.findFirst.mockResolvedValue(mockConversation);

            const result = await conversationService.getConversationStats(
                'user-123',
                'conv-123'
            );

            expect(result).toHaveProperty('totalTokens', 300);
        });

        it('should throw error if conversation not found', async () => {
            mockPrisma.conversation.findFirst.mockResolvedValue(null);

            await expect(
                conversationService.getConversationStats('user-123', 'invalid-id')
            ).rejects.toThrow('Conversation not found');
        });
    });
});
