import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from 'database';
import { AppError } from '../middleware/error.middleware';

interface RegisterData {
    email: string;
    password: string;
    name: string;
}

interface LoginData {
    email: string;
    password: string;
}

export class AuthService {
    /**
     * Register a new user
     */
    async register(data: RegisterData) {
        const { email, password, name } = data;

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            throw new AppError('User with this email already exists', 400);
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
            },
            select: {
                id: true,
                email: true,
                name: true,
                avatar: true,
                emailVerified: true,
                createdAt: true,
            },
        });

        // Generate JWT token
        const token = this.generateToken(user.id, user.email);

        return {
            user,
            token,
        };
    }

    /**
     * Login user
     */
    async login(data: LoginData) {
        const { email, password } = data;

        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new AppError('Invalid email or password', 401);
        }

        // Check if user is active
        if (!user.isActive) {
            throw new AppError('Account is deactivated', 403);
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            throw new AppError('Invalid email or password', 401);
        }

        // Generate JWT token
        const token = this.generateToken(user.id, user.email);

        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                avatar: user.avatar,
                emailVerified: user.emailVerified,
                createdAt: user.createdAt,
            },
            token,
        };
    }

    /**
     * Verify JWT token
     */
    verifyToken(token: string) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
                id: string;
                email: string;
            };
            return decoded;
        } catch (error) {
            throw new AppError('Invalid or expired token', 401);
        }
    }

    /**
     * Generate JWT token
     */
    private generateToken(id: string, email: string): string {
        return jwt.sign(
            { id, email },
            process.env.JWT_SECRET!,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as jwt.SignOptions
        );
    }

    /**
     * Change password
     */
    async changePassword(userId: string, oldPassword: string, newPassword: string) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new AppError('User not found', 404);
        }

        // Verify old password
        const isPasswordValid = await bcrypt.compare(oldPassword, user.password);

        if (!isPasswordValid) {
            throw new AppError('Current password is incorrect', 401);
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        await prisma.user.update({
            where: { id: userId },
            data: { password: hashedPassword },
        });

        return { message: 'Password changed successfully' };
    }

    /**
     * Request password reset (placeholder for email functionality)
     */
    async requestPasswordReset(email: string) {
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            // Don't reveal if user exists
            return { message: 'If the email exists, a reset link has been sent' };
        }

        // TODO: Generate reset token and send email
        // For now, just return success message
        return { message: 'If the email exists, a reset link has been sent' };
    }
}

export const authService = new AuthService();
