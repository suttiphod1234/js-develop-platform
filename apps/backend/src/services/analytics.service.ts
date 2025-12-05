import { prisma } from 'database';

interface AnalyticsEvent {
    userId: string;
    event: string;
    metadata?: Record<string, any>;
}

export class AnalyticsService {
    /**
     * Track event
     */
    async trackEvent(event: AnalyticsEvent) {
        const { userId, event: eventName, metadata = {} } = event;

        // Track in usage table
        await prisma.usage.create({
            data: {
                userId,
                provider: metadata.provider || 'system',
                model: metadata.model || 'n/a',
                endpoint: eventName,
                tokens: metadata.tokens || 0,
                cost: metadata.cost || 0,
            },
        });
    }

    /**
     * Get user analytics
     */
    async getUserAnalytics(userId: string, days: number = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const usage = await prisma.usage.findMany({
            where: {
                userId,
                createdAt: {
                    gte: startDate,
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        // Aggregate by day
        const dailyStats = this.aggregateByDay(usage);

        // Aggregate by provider
        const providerStats = this.aggregateByProvider(usage);

        // Calculate totals
        const totals = {
            requests: usage.length,
            tokens: usage.reduce((sum, u) => sum + (u.tokens || 0), 0),
            cost: usage.reduce((sum, u) => sum + (u.cost || 0), 0),
        };

        return {
            daily: dailyStats,
            providers: providerStats,
            totals,
            period: { days, startDate, endDate: new Date() },
        };
    }

    /**
     * Get top users
     */
    async getTopUsers(limit: number = 10) {
        const users = await prisma.usage.groupBy({
            by: ['userId'],
            _sum: {
                tokens: true,
                cost: true,
            },
            _count: true,
            orderBy: {
                _sum: {
                    tokens: 'desc',
                },
            },
            take: limit,
        });

        return users.map((user) => ({
            userId: user.userId,
            requests: user._count,
            tokens: user._sum.tokens || 0,
            cost: user._sum.cost || 0,
        }));
    }

    /**
     * Get platform stats
     */
    async getPlatformStats() {
        const [totalUsers, totalConversations, totalMessages, totalUsage] = await Promise.all([
            prisma.user.count(),
            prisma.conversation.count(),
            prisma.message.count(),
            prisma.usage.aggregate({
                _sum: {
                    tokens: true,
                    cost: true,
                },
                _count: true,
            }),
        ]);

        return {
            users: totalUsers,
            conversations: totalConversations,
            messages: totalMessages,
            requests: totalUsage._count,
            tokens: totalUsage._sum.tokens || 0,
            cost: totalUsage._sum.cost || 0,
        };
    }

    /**
     * Aggregate usage by day
     */
    private aggregateByDay(usage: any[]) {
        const byDay: Record<string, { requests: number; tokens: number; cost: number }> = {};

        usage.forEach((u) => {
            const date = u.createdAt.toISOString().split('T')[0];
            if (!byDay[date]) {
                byDay[date] = { requests: 0, tokens: 0, cost: 0 };
            }
            byDay[date].requests++;
            byDay[date].tokens += u.tokens || 0;
            byDay[date].cost += u.cost || 0;
        });

        return Object.entries(byDay).map(([date, stats]) => ({
            date,
            ...stats,
        }));
    }

    /**
     * Aggregate usage by provider
     */
    private aggregateByProvider(usage: any[]) {
        const byProvider: Record<string, { requests: number; tokens: number; cost: number }> = {};

        usage.forEach((u) => {
            const provider = u.provider;
            if (!byProvider[provider]) {
                byProvider[provider] = { requests: 0, tokens: 0, cost: 0 };
            }
            byProvider[provider].requests++;
            byProvider[provider].tokens += u.tokens || 0;
            byProvider[provider].cost += u.cost || 0;
        });

        return Object.entries(byProvider).map(([provider, stats]) => ({
            provider,
            ...stats,
        }));
    }
}

export const analyticsService = new AnalyticsService();
