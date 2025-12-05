import { prisma } from 'database';

// Mock dependencies
jest.mock('database', () => ({
    prisma: {
        user: {
            findUnique: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        },
        apiKey: {
            count: jest.fn(),
        },
        usage: {
            aggregate: jest.fn(),
        },
        conversation: {
            count: jest.fn(),
        },
    },
}));

// Import after mocks
import { userService } from '../user.service';

describe('UserService', () => {
    const mockPrisma = prisma as any;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getUserById', () => {
        it('should get user profile by ID', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                name: 'Test User',
                avatar: null,
                emailVerified: true,
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            mockPrisma.user.findUnique.mockResolvedValue(mockUser);

            const result = await userService.getUserById('user-123');

            expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
                where: { id: 'user-123' },
                select: expect.any(Object),
            });
            expect(result).toEqual(mockUser);
        });

        it('should throw error if user not found', async () => {
            mockPrisma.user.findUnique.mockResolvedValue(null);

            await expect(userService.getUserById('invalid-id')).rejects.toThrow(
                'User not found'
            );
        });
    });

    describe('updateProfile', () => {
        it('should successfully update user profile', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                name: 'Updated Name',
                avatar: 'https://example.com/avatar.jpg',
                emailVerified: true,
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            mockPrisma.user.update.mockResolvedValue(mockUser);

            const result = await userService.updateProfile('user-123', {
                name: 'Updated Name',
                avatar: 'https://example.com/avatar.jpg',
            });

            expect(mockPrisma.user.update).toHaveBeenCalledWith({
                where: { id: 'user-123' },
                data: {
                    name: 'Updated Name',
                    avatar: 'https://example.com/avatar.jpg',
                },
                select: expect.any(Object),
            });
            expect(result).toHaveProperty('name', 'Updated Name');
        });
    });

    describe('getUserStats', () => {
        it('should get user statistics', async () => {
            const mockApiKeyCount = 3;
            const mockConversationCount = 5;
            const mockUsageStats = {
                _sum: { tokens: 5000, cost: 0.5 },
                _count: 10,
            };

            mockPrisma.apiKey.count.mockResolvedValue(mockApiKeyCount);
            mockPrisma.conversation.count.mockResolvedValue(mockConversationCount);
            mockPrisma.usage.aggregate.mockResolvedValue(mockUsageStats);

            const result = await userService.getUserStats('user-123');

            expect(result).toHaveProperty('apiKeys', 3);
            expect(result).toHaveProperty('conversations', 5);
            expect(result).toHaveProperty('totalRequests', 10);
            expect(result).toHaveProperty('totalTokens', 5000);
            expect(result).toHaveProperty('totalCost', 0.5);
        });

        it('should return zero stats for user with no usage', async () => {
            const mockUsageStats = {
                _sum: { tokens: null, cost: null },
                _count: 0,
            };

            mockPrisma.apiKey.count.mockResolvedValue(0);
            mockPrisma.conversation.count.mockResolvedValue(0);
            mockPrisma.usage.aggregate.mockResolvedValue(mockUsageStats);

            const result = await userService.getUserStats('user-123');

            expect(result).toHaveProperty('totalRequests', 0);
            expect(result).toHaveProperty('totalTokens', 0);
            expect(result).toHaveProperty('totalCost', 0);
        });
    });

    describe('deactivateAccount', () => {
        it('should successfully deactivate user account', async () => {
            mockPrisma.user.update.mockResolvedValue({ id: 'user-123', isActive: false });

            const result = await userService.deactivateAccount('user-123');

            expect(mockPrisma.user.update).toHaveBeenCalledWith({
                where: { id: 'user-123' },
                data: { isActive: false },
            });
            expect(result).toEqual({ message: 'Account deactivated successfully' });
        });
    });

    describe('deleteAccount', () => {
        it('should successfully delete user account', async () => {
            mockPrisma.user.delete.mockResolvedValue({ id: 'user-123' });

            const result = await userService.deleteAccount('user-123');

            expect(mockPrisma.user.delete).toHaveBeenCalledWith({
                where: { id: 'user-123' },
            });
            expect(result).toEqual({ message: 'Account deleted successfully' });
        });
    });
});
