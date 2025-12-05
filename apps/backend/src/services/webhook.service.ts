import { prisma } from 'database';
import axios from 'axios';
import { AppError } from '../middleware/error.middleware';
import { logger } from '../utils/logger';

interface WebhookEvent {
    event: string;
    data: any;
    userId?: string;
    timestamp: number;
}

export class WebhookService {
    /**
     * Create a new webhook
     */
    async createWebhook(userId: string, url: string, events: string[]) {
        // Validate URL
        try {
            new URL(url);
        } catch (error) {
            throw new AppError('Invalid webhook URL', 400);
        }

        const webhook = await prisma.webhook.create({
            data: {
                userId,
                url,
                events,
                secret: this.generateSecret(),
            },
        });

        return webhook;
    }

    /**
     * Get user's webhooks
     */
    async getUserWebhooks(userId: string) {
        return await prisma.webhook.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }

    /**
     * Update webhook
     */
    async updateWebhook(userId: string, webhookId: string, data: { url?: string; events?: string[]; isActive?: boolean }) {
        const webhook = await prisma.webhook.findFirst({
            where: { id: webhookId, userId },
        });

        if (!webhook) {
            throw new AppError('Webhook not found', 404);
        }

        return await prisma.webhook.update({
            where: { id: webhookId },
            data,
        });
    }

    /**
     * Delete webhook
     */
    async deleteWebhook(userId: string, webhookId: string) {
        const webhook = await prisma.webhook.findFirst({
            where: { id: webhookId, userId },
        });

        if (!webhook) {
            throw new AppError('Webhook not found', 404);
        }

        await prisma.webhook.delete({
            where: { id: webhookId },
        });

        return { message: 'Webhook deleted successfully' };
    }

    /**
     * Trigger webhook event
     */
    async triggerEvent(event: WebhookEvent) {
        const { event: eventType, data, userId } = event;

        // Find webhooks that listen to this event
        const webhooks = await prisma.webhook.findMany({
            where: {
                userId,
                isActive: true,
                events: {
                    has: eventType,
                },
            },
        });

        // Send to all matching webhooks
        const promises = webhooks.map((webhook) =>
            this.sendWebhook(webhook.url, webhook.secret, event)
        );

        await Promise.allSettled(promises);
    }

    /**
     * Send webhook HTTP request
     */
    private async sendWebhook(url: string, secret: string, event: WebhookEvent) {
        try {
            const response = await axios.post(
                url,
                event,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Webhook-Secret': secret,
                        'X-Webhook-Event': event.event,
                    },
                    timeout: 5000,
                }
            );

            logger.info(`Webhook sent successfully to ${url}`);
            return response.data;
        } catch (error) {
            logger.error(`Webhook failed for ${url}:`, error);
            throw error;
        }
    }

    /**
     * Generate webhook secret
     */
    private generateSecret(): string {
        return `whsec_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    }
}

export const webhookService = new WebhookService();

// Event types
export const WEBHOOK_EVENTS = {
    CONVERSATION_CREATED: 'conversation.created',
    CONVERSATION_UPDATED: 'conversation.updated',
    MESSAGE_SENT: 'message.sent',
    MESSAGE_RECEIVED: 'message.received',
    USAGE_THRESHOLD: 'usage.threshold',
    API_KEY_CREATED: 'api_key.created',
    API_KEY_REVOKED: 'api_key.revoked',
};
