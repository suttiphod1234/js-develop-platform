import { prisma } from 'database';

jest.mock('database', () => ({
    prisma: {
        usage: {
            create: jest.fn(),
            findMany: jest.fn(),
            groupBy: jest.fn(),
            aggregate: jest.fn(),
        },
        user: {
            count: jest.fn(),
        },
        conversation: {
            count: jest.fn(),
        },
        message: {
            count: jest.fn(),
        },
    },
}));

import { analyticsService } from '../analytics.service';

describe('AnalyticsService', () => {
    const mockPrisma = prisma as any;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('trackEvent', () => {
        it('should track an analytics event', async () => {
            mockPrisma.usage.create.mockResolvedValue({
                id: 'usage-123',
                userId: 'user-123',
                provider: 'openai',
            });

            await analyticsService.trackEvent({
                userId: 'user-123',
                event: 'chat_completion',
                metadata: {
                    provider: 'openai',
                    model: 'gpt-4',
                    tokens: 1000,
                    cost: 0.02,
                },
            });

            expect(mockPrisma.usage.create).toHaveBeenCalledWith({
                data: {
                    userId: 'user-123',
                    provider: 'openai',
                    model: 'gpt-4',
                    endpoint: 'chat_completion',
                    tokens: 1000,
                    cost: 0.02,
                },
            });
        });

        it('should use default values for missing metadata', async () => {
            mockPrisma.usage.create.mockResolvedValue({});

            await analyticsService.trackEvent({
                userId: 'user-123',
                event: 'test_event',
            });

            expect(mockPrisma.usage.create).toHaveBeenCalledWith({
                data: expect.objectContaining({
                    provider: 'system',
                    model: 'n/a',
                    tokens: 0,
                    cost: 0,
                }),
            });
        });
    });

    describe('getUserAnalytics', () => {
        it('should get user analytics for specified days', async () => {
            const mockUsageData = [
                {
                    createdAt: new Date('2024-12-01'),
                    provider: 'openai',
                    tokens: 1000,
                    cost: 0.02,
                },
                {
                    createdAt: new Date('2024-12-02'),
                    provider: 'anthropic',
                    tokens: 1500,
                    cost: 0.03,
                },
            ];

            mockPrisma.usage.findMany.mockResolvedValue(mockUsageData);

            const result = await analyticsService.getUserAnalytics('user-123', 7);

            expect(mockPrisma.usage.findMany).toHaveBeenCalled();
            expect(result).toHaveProperty('daily');
            expect(result).toHaveProperty('providers');
            expect(result).toHaveProperty('totals');
            expect(result.totals).toHaveProperty('requests', 2);
            expect(result.totals).toHaveProperty('tokens', 2500);
        });

        it('should use default 30 days if not specified', async () => {
            mockPrisma.usage.findMany.mockResolvedValue([]);

            await analyticsService.getUserAnalytics('user-123');

            expect(mockPrisma.usage.findMany).toHaveBeenCalled();
        });
    });

    describe('getTopUsers', () => {
        it('should get top users by usage', async () => {
            const mockTopUsers = [
                {
                    userId: 'user-1',
                    _sum: { tokens: 10000, cost: 1.0 },
                    _count: 100,
                },
                {
                    userId: 'user-2',
                    _sum: { tokens: 8000, cost: 0.8 },
                    _count: 80,
                },
            ];

            mockPrisma.usage.groupBy.mockResolvedValue(mockTopUsers);

            const result = await analyticsService.getTopUsers(10);

            expect(mockPrisma.usage.groupBy).toHaveBeenCalled();
            expect(result).toHaveLength(2);
            expect(result[0]).toHaveProperty('userId', 'user-1');
            expect(result[0]).toHaveProperty('tokens', 10000);
        });

        it('should use default limit of 10', async () => {
            mockPrisma.usage.groupBy.mockResolvedValue([]);

            await analyticsService.getTopUsers();

            expect(mockPrisma.usage.groupBy).toHaveBeenCalled();
        });
    });

    describe('getPlatformStats', () => {
        it('should get platform-wide statistics', async () => {
            const mockTotalUsers = 100;
            const mockTotalConversations = 500;
            const mockTotalMessages = 2000;
            const mockTotalUsage = {
                _sum: { tokens: 1000000, cost: 100 },
                _count: 5000,
            };

            mockPrisma.user.count.mockResolvedValue(mockTotalUsers);
            mockPrisma.conversation.count.mockResolvedValue(mockTotalConversations);
            mockPrisma.message.count.mockResolvedValue(mockTotalMessages);
            mockPrisma.usage.aggregate.mockResolvedValue(mockTotalUsage);

            const result = await analyticsService.getPlatformStats();

            expect(result).toHaveProperty('users', 100);
            expect(result).toHaveProperty('conversations', 500);
            expect(result).toHaveProperty('messages', 2000);
            expect(result).toHaveProperty('requests', 5000);
            expect(result).toHaveProperty('tokens', 1000000);
            expect(result).toHaveProperty('cost', 100);
        });

        it('should handle null values in aggregation', async () => {
            mockPrisma.user.count.mockResolvedValue(0);
            mockPrisma.conversation.count.mockResolvedValue(0);
            mockPrisma.message.count.mockResolvedValue(0);
            mockPrisma.usage.aggregate.mockResolvedValue({
                _sum: { tokens: null, cost: null },
                _count: 0,
            });

            const result = await analyticsService.getPlatformStats();

            expect(result).toHaveProperty('tokens', 0);
            expect(result).toHaveProperty('cost', 0);
        });
    });
});
