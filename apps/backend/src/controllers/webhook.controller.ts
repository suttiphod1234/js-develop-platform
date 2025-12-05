import { Response } from 'express';
import { webhookService, WEBHOOK_EVENTS } from '../services/webhook.service';
import { asyncHandler } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

export class WebhookController {
    /**
     * Create webhook
     */
    createWebhook = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { url, events } = req.body;

        const webhook = await webhookService.createWebhook(userId, url, events);

        res.status(201).json({
            status: 'success',
            data: { webhook },
        });
    });

    /**
     * Get all webhooks
     */
    getWebhooks = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;

        const webhooks = await webhookService.getUserWebhooks(userId);

        res.json({
            status: 'success',
            data: { webhooks },
        });
    });

    /**
     * Update webhook
     */
    updateWebhook = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { id } = req.params;
        const { url, events, isActive } = req.body;

        const webhook = await webhookService.updateWebhook(userId, id, {
            url,
            events,
            isActive,
        });

        res.json({
            status: 'success',
            message: 'Webhook updated successfully',
            data: { webhook },
        });
    });

    /**
     * Delete webhook
     */
    deleteWebhook = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { id } = req.params;

        const result = await webhookService.deleteWebhook(userId, id);

        res.json({
            status: 'success',
            data: result,
        });
    });

    /**
     * Get available events
     */
    getEvents = asyncHandler(async (req: AuthRequest, res: Response) => {
        res.json({
            status: 'success',
            data: {
                events: Object.values(WEBHOOK_EVENTS),
            },
        });
    });
}

export const webhookController = new WebhookController();
