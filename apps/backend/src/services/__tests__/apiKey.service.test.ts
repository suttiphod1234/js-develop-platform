import { prisma } from 'database';
import crypto from 'crypto';

// Mock dependencies
jest.mock('database', () => ({
    prisma: {
        apiKey: {
            create: jest.fn(),
            findUnique: jest.fn(),
            findMany: jest.fn(),
            findFirst: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        },
    },
}));
jest.mock('crypto');

// Import after mocks
import { apiKeyService } from '../apiKey.service';

describe('ApiKeyService', () => {
    const mockPrisma = prisma as any;
    const mockCrypto = crypto as jest.Mocked<typeof crypto>;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createApiKey', () => {
        it('should successfully create a new API key', async () => {
            const mockApiKey = {
                id: 'key-123',
                key: 'jsd_randomhexstring',
                name: 'Test Key',
                rateLimit: 100,
                isActive: true,
                createdAt: new Date(),
            };

            mockCrypto.randomBytes = jest.fn().mockReturnValue({
                toString: jest.fn().mockReturnValue('randomhexstring'),
            }) as any;

            mockPrisma.apiKey.create.mockResolvedValue(mockApiKey);

            const result = await apiKeyService.createApiKey('user-123', 'Test Key');

            expect(mockPrisma.apiKey.create).toHaveBeenCalled();
            expect(result).toHaveProperty('key');
            expect(result).toHaveProperty('name', 'Test Key');
        });

        it('should use default rate limit if not provided', async () => {
            mockCrypto.randomBytes = jest.fn().mockReturnValue({
                toString: jest.fn().mockReturnValue('abc123'),
            }) as any;

            mockPrisma.apiKey.create.mockResolvedValue({
                id: 'key-123',
                key: 'jsd_abc123',
                name: 'Test Key',
                rateLimit: 100,
            });

            await apiKeyService.createApiKey('user-123', 'Test Key');

            expect(mockPrisma.apiKey.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({
                        rateLimit: 100,
                    }),
                })
            );
        });
    });

    describe('getUserApiKeys', () => {
        it('should list all API keys for a user', async () => {
            const mockApiKeys = [
                { id: 'key-1', name: 'Key 1', key: 'jsd_key1', isActive: true },
                { id: 'key-2', name: 'Key 2', key: 'jsd_key2', isActive: true },
            ];

            mockPrisma.apiKey.findMany.mockResolvedValue(mockApiKeys);

            const result = await apiKeyService.getUserApiKeys('user-123');

            expect(mockPrisma.apiKey.findMany).toHaveBeenCalledWith({
                where: { userId: 'user-123' },
                select: expect.any(Object),
                orderBy: { createdAt: 'desc' },
            });
            expect(result).toHaveLength(2);
        });

        it('should return empty array if user has no keys', async () => {
            mockPrisma.apiKey.findMany.mockResolvedValue([]);

            const result = await apiKeyService.getUserApiKeys('user-123');

            expect(result).toEqual([]);
        });
    });

    describe('validateApiKey', () => {
        it('should validate active API key and return user info', async () => {
            const mockApiKey = {
                id: 'key-123',
                key: 'jsd_valid_key',
                isActive: true,
                rateLimit: 100,
                user: {
                    id: 'user-123',
                    email: 'test@example.com',
                    isActive: true,
                },
            };

            mockPrisma.apiKey.findUnique.mockResolvedValue(mockApiKey);
            mockPrisma.apiKey.update.mockResolvedValue(mockApiKey);

            const result = await apiKeyService.validateApiKey('jsd_valid_key');

            expect(result).toHaveProperty('userId', 'user-123');
            expect(result).toHaveProperty('apiKeyId', 'key-123');
            expect(result).toHaveProperty('rateLimit', 100);
            expect(mockPrisma.apiKey.update).toHaveBeenCalled(); // Update lastUsedAt
        });

        it('should throw error for invalid API key', async () => {
            mockPrisma.apiKey.findUnique.mockResolvedValue(null);

            await expect(apiKeyService.validateApiKey('invalid_key')).rejects.toThrow(
                'Invalid API key'
            );
        });

        it('should throw error for inactive API key', async () => {
            const mockApiKey = {
                id: 'key-123',
                key: 'jsd_inactive_key',
                isActive: false,
                user: { isActive: true },
            };

            mockPrisma.apiKey.findUnique.mockResolvedValue(mockApiKey);

            await expect(apiKeyService.validateApiKey('jsd_inactive_key')).rejects.toThrow(
                'API key is inactive'
            );
        });

        it('should throw error if user account is inactive', async () => {
            const mockApiKey = {
                id: 'key-123',
                key: 'jsd_valid_key',
                isActive: true,
                user: {
                    id: 'user-123',
                    isActive: false,
                },
            };

            mockPrisma.apiKey.findUnique.mockResolvedValue(mockApiKey);

            await expect(apiKeyService.validateApiKey('jsd_valid_key')).rejects.toThrow(
                'User account is inactive'
            );
        });
    });

    describe('revokeApiKey', () => {
        it('should successfully revoke (deactivate) an API key', async () => {
            const mockApiKey = {
                id: 'key-123',
                userId: 'user-123',
            };

            mockPrisma.apiKey.findFirst.mockResolvedValue(mockApiKey);
            mockPrisma.apiKey.update.mockResolvedValue({ ...mockApiKey, isActive: false });

            const result = await apiKeyService.revokeApiKey('user-123', 'key-123');

            expect(mockPrisma.apiKey.update).toHaveBeenCalledWith({
                where: { id: 'key-123' },
                data: { isActive: false },
            });
            expect(result).toEqual({ message: 'API key revoked successfully' });
        });

        it('should throw error if key does not belong to user', async () => {
            mockPrisma.apiKey.findFirst.mockResolvedValue(null);

            await expect(apiKeyService.revokeApiKey('user-123', 'key-123')).rejects.toThrow(
                'API key not found'
            );
        });
    });

    describe('deleteApiKey', () => {
        it('should successfully delete an API key', async () => {
            const mockApiKey = {
                id: 'key-123',
                userId: 'user-123',
            };

            mockPrisma.apiKey.findFirst.mockResolvedValue(mockApiKey);
            mockPrisma.apiKey.delete.mockResolvedValue(mockApiKey);

            const result = await apiKeyService.deleteApiKey('user-123', 'key-123');

            expect(mockPrisma.apiKey.delete).toHaveBeenCalledWith({
                where: { id: 'key-123' },
            });
            expect(result).toEqual({ message: 'API key deleted successfully' });
        });

        it('should throw error if key not found', async () => {
            mockPrisma.apiKey.findFirst.mockResolvedValue(null);

            await expect(apiKeyService.deleteApiKey('user-123', 'invalid-key')).rejects.toThrow(
                'API key not found'
            );
        });
    });

    describe('updateApiKey', () => {
        it('should successfully update API key settings', async () => {
            const mockApiKey = {
                id: 'key-123',
                userId: 'user-123',
                name: 'Old Name',
                rateLimit: 100,
            };

            const updatedApiKey = {
                ...mockApiKey,
                name: 'New Name',
                rateLimit: 200,
            };

            mockPrisma.apiKey.findFirst.mockResolvedValue(mockApiKey);
            mockPrisma.apiKey.update.mockResolvedValue(updatedApiKey);

            const result = await apiKeyService.updateApiKey('user-123', 'key-123', {
                name: 'New Name',
                rateLimit: 200,
            });

            expect(mockPrisma.apiKey.update).toHaveBeenCalled();
            expect(result).toHaveProperty('name', 'New Name');
            expect(result).toHaveProperty('rateLimit', 200);
        });

        it('should throw error if key not found', async () => {
            mockPrisma.apiKey.findFirst.mockResolvedValue(null);

            await expect(
                apiKeyService.updateApiKey('user-123', 'invalid-key', { name: 'New Name' })
            ).rejects.toThrow('API key not found');
        });
    });
});
