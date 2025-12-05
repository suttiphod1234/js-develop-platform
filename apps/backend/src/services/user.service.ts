import { prisma } from 'database';
import { AppError } from '../middleware/error.middleware';

export class UserService {
    /**
     * Get user by ID
     */
    async getUserById(userId: string) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                avatar: true,
                emailVerified: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        if (!user) {
            throw new AppError('User not found', 404);
        }

        return user;
    }

    /**
     * Update user profile
     */
    async updateProfile(userId: string, data: { name?: string; avatar?: string }) {
        const user = await prisma.user.update({
            where: { id: userId },
            data,
            select: {
                id: true,
                email: true,
                name: true,
                avatar: true,
                emailVerified: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        return user;
    }

    /**
     * Get user statistics
     */
    async getUserStats(userId: string) {
        const [apiKeysCount, conversationsCount, totalUsage] = await Promise.all([
            prisma.apiKey.count({
                where: { userId, isActive: true },
            }),
            prisma.conversation.count({
                where: { userId },
            }),
            prisma.usage.aggregate({
                where: { userId },
                _sum: {
                    tokens: true,
                    cost: true,
                },
                _count: true,
            }),
        ]);

        return {
            apiKeys: apiKeysCount,
            conversations: conversationsCount,
            totalRequests: totalUsage._count,
            totalTokens: totalUsage._sum.tokens || 0,
            totalCost: totalUsage._sum.cost || 0,
        };
    }

    /**
     * Deactivate user account
     */
    async deactivateAccount(userId: string) {
        await prisma.user.update({
            where: { id: userId },
            data: { isActive: false },
        });

        return { message: 'Account deactivated successfully' };
    }

    /**
     * Delete user account
     */
    async deleteAccount(userId: string) {
        // This will cascade delete all related data
        await prisma.user.delete({
            where: { id: userId },
        });

        return { message: 'Account deleted successfully' };
    }
}

export const userService = new UserService();
