import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from 'database';

// Mock dependencies
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');
jest.mock('database', () => ({
    prisma: {
        user: {
            create: jest.fn(),
            findUnique: jest.fn(),
            update: jest.fn(),
        },
    },
}));

// Import after mocks
import { authService } from '../auth.service';

describe('AuthService', () => {
    const mockBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;
    const mockJwt = jwt as jest.Mocked<typeof jwt>;
    const mockPrisma = prisma as any;

    beforeEach(() => {
        jest.clearAllMocks();
        process.env.JWT_SECRET = 'test-secret';
        process.env.JWT_EXPIRES_IN = '7d';
    });

    describe('register', () => {
        it('should successfully register a new user', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                name: 'Test User',
                avatar: null,
                emailVerified: false,
                createdAt: new Date(),
            };

            const registerData = {
                email: 'test@example.com',
                password: 'password123',
                name: 'Test User',
            };

            mockPrisma.user.findUnique.mockResolvedValue(null);
            mockBcrypt.hash.mockResolvedValue('hashedPassword' as never);
            mockPrisma.user.create.mockResolvedValue(mockUser);
            mockJwt.sign.mockReturnValue('mock-jwt-token' as never);

            const result = await authService.register(registerData);

            expect(mockBcrypt.hash).toHaveBeenCalledWith('password123', 10);
            expect(mockPrisma.user.create).toHaveBeenCalled();
            expect(result).toHaveProperty('token');
            expect(result).toHaveProperty('user');
        });

        it('should throw error if email already exists', async () => {
            const registerData = {
                email: 'existing@example.com',
                password: 'password123',
                name: 'Test User',
            };

            mockPrisma.user.findUnique.mockResolvedValue({ id: 'existing-user' });

            await expect(authService.register(registerData)).rejects.toThrow(
                'User with this email already exists'
            );
        });
    });

    describe('login', () => {
        it('should successfully login with correct credentials', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                password: 'hashedPassword',
                name: 'Test User',
                avatar: null,
                emailVerified: true,
                isActive: true,
                createdAt: new Date(),
            };

            const loginData = {
                email: 'test@example.com',
                password: 'password123',
            };

            mockPrisma.user.findUnique.mockResolvedValue(mockUser);
            mockBcrypt.compare.mockResolvedValue(true as never);
            mockJwt.sign.mockReturnValue('mock-jwt-token' as never);

            const result = await authService.login(loginData);

            expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
                where: { email: 'test@example.com' },
            });
            expect(mockBcrypt.compare).toHaveBeenCalledWith('password123', 'hashedPassword');
            expect(result).toHaveProperty('token', 'mock-jwt-token');
            expect(result).toHaveProperty('user');
        });

        it('should throw error if user not found', async () => {
            mockPrisma.user.findUnique.mockResolvedValue(null);

            await expect(
                authService.login({
                    email: 'nonexistent@example.com',
                    password: 'password123',
                })
            ).rejects.toThrow('Invalid email or password');
        });

        it('should throw error if password is incorrect', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                password: 'hashedPassword',
                isActive: true,
            };

            mockPrisma.user.findUnique.mockResolvedValue(mockUser);
            mockBcrypt.compare.mockResolvedValue(false as never);

            await expect(
                authService.login({
                    email: 'test@example.com',
                    password: 'wrongPassword',
                })
            ).rejects.toThrow('Invalid email or password');
        });

        it('should throw error if account is deactivated', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                password: 'hashedPassword',
                isActive: false,
            };

            mockPrisma.user.findUnique.mockResolvedValue(mockUser);

            await expect(
                authService.login({
                    email: 'test@example.com',
                    password: 'password123',
                })
            ).rejects.toThrow('Account is deactivated');
        });
    });

    describe('verifyToken', () => {
        it('should verify valid JWT token', () => {
            const mockDecoded = {
                id: 'user-123',
                email: 'test@example.com',
            };

            mockJwt.verify.mockReturnValue(mockDecoded as never);

            const result = authService.verifyToken('valid-token');

            expect(mockJwt.verify).toHaveBeenCalledWith('valid-token', 'test-secret');
            expect(result).toEqual(mockDecoded);
        });

        it('should throw error for invalid token', () => {
            mockJwt.verify.mockImplementation(() => {
                throw new Error('Invalid token');
            });

            expect(() => authService.verifyToken('invalid-token')).toThrow(
                'Invalid or expired token'
            );
        });
    });

    describe('changePassword', () => {
        it('should successfully change password', async () => {
            const mockUser = {
                id: 'user-123',
                password: 'oldHashedPassword',
            };

            mockPrisma.user.findUnique.mockResolvedValue(mockUser);
            mockBcrypt.compare.mockResolvedValue(true as never);
            mockBcrypt.hash.mockResolvedValue('newHashedPassword' as never);
            mockPrisma.user.update.mockResolvedValue({});

            const result = await authService.changePassword(
                'user-123',
                'oldPassword',
                'newPassword'
            );

            expect(mockBcrypt.compare).toHaveBeenCalledWith('oldPassword', 'oldHashedPassword');
            expect(mockBcrypt.hash).toHaveBeenCalledWith('newPassword', 10);
            expect(mockPrisma.user.update).toHaveBeenCalled();
            expect(result).toEqual({ message: 'Password changed successfully' });
        });

        it('should throw error if old password is incorrect', async () => {
            const mockUser = {
                id: 'user-123',
                password: 'hashedPassword',
            };

            mockPrisma.user.findUnique.mockResolvedValue(mockUser);
            mockBcrypt.compare.mockResolvedValue(false as never);

            await expect(
                authService.changePassword('user-123', 'wrongPassword', 'newPassword')
            ).rejects.toThrow('Current password is incorrect');
        });
    });
});
