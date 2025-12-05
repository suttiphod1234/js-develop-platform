import crypto from 'crypto';
import { prisma } from 'database';
import { AppError } from '../middleware/error.middleware';

export class ApiKeyService {
    /**
     * Generate a new API key
     */
    async createApiKey(userId: string, name: string, rateLimit?: number) {
        // Generate unique API key
        const key = this.generateKey();

        const apiKey = await prisma.apiKey.create({
            data: {
                key,
                name,
                userId,
                rateLimit: rateLimit || 100,
            },
            select: {
                id: true,
                key: true,
                name: true,
                rateLimit: true,
                isActive: true,
                createdAt: true,
            },
        });

        return apiKey;
    }

    /**
     * Get all API keys for a user
     */
    async getUserApiKeys(userId: string) {
        const apiKeys = await prisma.apiKey.findMany({
            where: { userId },
            select: {
                id: true,
                key: true,
                name: true,
                rateLimit: true,
                isActive: true,
                lastUsedAt: true,
                createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        return apiKeys;
    }

    /**
     * Validate API key
     */
    async validateApiKey(key: string) {
        const apiKey = await prisma.apiKey.findUnique({
            where: { key },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        isActive: true,
                    },
                },
            },
        });

        if (!apiKey) {
            throw new AppError('Invalid API key', 401);
        }

        if (!apiKey.isActive) {
            throw new AppError('API key is inactive', 403);
        }

        if (!apiKey.user.isActive) {
            throw new AppError('User account is inactive', 403);
        }

        // Update last used timestamp
        await prisma.apiKey.update({
            where: { id: apiKey.id },
            data: { lastUsedAt: new Date() },
        });

        return {
            apiKeyId: apiKey.id,
            userId: apiKey.user.id,
            rateLimit: apiKey.rateLimit,
        };
    }

    /**
     * Revoke (deactivate) API key
     */
    async revokeApiKey(userId: string, apiKeyId: string) {
        const apiKey = await prisma.apiKey.findFirst({
            where: {
                id: apiKeyId,
                userId,
            },
        });

        if (!apiKey) {
            throw new AppError('API key not found', 404);
        }

        await prisma.apiKey.update({
            where: { id: apiKeyId },
            data: { isActive: false },
        });

        return { message: 'API key revoked successfully' };
    }

    /**
     * Delete API key
     */
    async deleteApiKey(userId: string, apiKeyId: string) {
        const apiKey = await prisma.apiKey.findFirst({
            where: {
                id: apiKeyId,
                userId,
            },
        });

        if (!apiKey) {
            throw new AppError('API key not found', 404);
        }

        await prisma.apiKey.delete({
            where: { id: apiKeyId },
        });

        return { message: 'API key deleted successfully' };
    }

    /**
     * Update API key settings
     */
    async updateApiKey(userId: string, apiKeyId: string, data: { name?: string; rateLimit?: number }) {
        const apiKey = await prisma.apiKey.findFirst({
            where: {
                id: apiKeyId,
                userId,
            },
        });

        if (!apiKey) {
            throw new AppError('API key not found', 404);
        }

        const updated = await prisma.apiKey.update({
            where: { id: apiKeyId },
            data,
            select: {
                id: true,
                key: true,
                name: true,
                rateLimit: true,
                isActive: true,
                lastUsedAt: true,
                createdAt: true,
            },
        });

        return updated;
    }

    /**
     * Generate unique API key
     */
    private generateKey(): string {
        const prefix = 'jsd';
        const randomBytes = crypto.randomBytes(24).toString('hex');
        return `${prefix}_${randomBytes}`;
    }
}

export const apiKeyService = new ApiKeyService();
