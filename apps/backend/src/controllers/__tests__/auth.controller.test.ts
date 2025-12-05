import request from 'supertest';
import express from 'express';
import { authController } from '../auth.controller';
import { authService } from '../../services/auth.service';

jest.mock('../../services/auth.service');

const app = express();
app.use(express.json());

app.post('/auth/register', authController.register);
app.post('/auth/login', authController.login);
app.post('/auth/change-password', authController.changePassword);

describe('AuthController', () => {
    const mockAuthService = authService as jest.Mocked<typeof authService>;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /auth/register', () => {
        it('should register a new user successfully', async () => {
            const mockResponse = {
                user: {
                    id: 'user-123',
                    email: 'test@example.com',
                    name: 'Test User',
                },
                token: 'mock-jwt-token',
            };

            mockAuthService.register.mockResolvedValue(mockResponse as any);

            const response = await request(app)
                .post('/auth/register')
                .send({
                    email: 'test@example.com',
                    password: 'password123',
                    name: 'Test User',
                });

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('status', 'success');
            expect(response.body.data).toHaveProperty('token');
            expect(mockAuthService.register).toHaveBeenCalledWith({
                email: 'test@example.com',
                password: 'password123',
                name: 'Test User',
            });
        });

        it('should call auth service with correct parameters', async () => {
            mockAuthService.register.mockResolvedValue({} as any);

            await request(app)
                .post('/auth/register')
                .send({
                    email: 'new@example.com',
                    password: 'pass123',
                    name: 'New User',
                });

            expect(mockAuthService.register).toHaveBeenCalledWith({
                email: 'new@example.com',
                password: 'pass123',
                name: 'New User',
            });
        });
    });

    describe('POST /auth/login', () => {
        it('should login user successfully', async () => {
            const mockResponse = {
                user: {
                    id: 'user-123',
                    email: 'test@example.com',
                    name: 'Test User',
                },
                token: 'mock-jwt-token',
            };

            mockAuthService.login.mockResolvedValue(mockResponse as any);

            const response = await request(app)
                .post('/auth/login')
                .send({
                    email: 'test@example.com',
                    password: 'password123',
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('status', 'success');
            expect(response.body.data).toHaveProperty('token');
            expect(mockAuthService.login).toHaveBeenCalledWith({
                email: 'test@example.com',
                password: 'password123',
            });
        });

        it('should return success message on login', async () => {
            mockAuthService.login.mockResolvedValue({
                user: { id: '1', email: 'test@test.com', name: 'Test' },
                token: 'token',
            } as any);

            const response = await request(app)
                .post('/auth/login')
                .send({
                    email: 'test@test.com',
                    password: 'password',
                });

            expect(response.body).toHaveProperty('message', 'Login successful');
        });
    });
});
