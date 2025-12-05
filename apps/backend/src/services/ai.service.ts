import { prisma } from 'database';
import { AIProviderFactory, ChatCompletionOptions, AIMessage } from 'ai-providers';
import { AppError } from '../middleware/error.middleware';

interface ChatRequest {
    message: string;
    provider?: string;
    model?: string;
    conversationId?: string;
    systemPrompt?: string;
}

export class AIService {
    /**
     * Send a chat message to AI
     */
    async chat(userId: string, request: ChatRequest) {
        const {
            message,
            provider: providerType = process.env.DEFAULT_AI_PROVIDER || 'openai',
            model,
            conversationId,
            systemPrompt,
        } = request;

        // Validate provider
        if (!AIProviderFactory.isSupported(providerType)) {
            throw new AppError(`Unsupported AI provider: ${providerType}`, 400);
        }

        // Get API key for the provider
        const apiKey = this.getProviderApiKey(providerType);
        if (!apiKey) {
            throw new AppError(`API key not configured for provider: ${providerType}`, 500);
        }

        // Create provider instance
        const provider = AIProviderFactory.createProvider(providerType, { apiKey, model });

        // Get or create conversation
        let conversation;
        if (conversationId) {
            conversation = await prisma.conversation.findFirst({
                where: {
                    id: conversationId,
                    userId,
                },
                include: {
                    messages: {
                        orderBy: { createdAt: 'asc' },
                        take: 20, // Last 20 messages for context
                    },
                },
            });

            if (!conversation) {
                throw new AppError('Conversation not found', 404);
            }
        } else {
            // Create new conversation
            conversation = await prisma.conversation.create({
                data: {
                    userId,
                    provider: providerType,
                    model: model || provider.getInfo().defaultModel,
                    title: message.substring(0, 50), // First 50 chars as title
                },
                include: {
                    messages: true,
                },
            });
        }

        // Build message history
        const messages: AIMessage[] = [
            ...conversation.messages.map((msg) => ({
                role: msg.role as 'system' | 'user' | 'assistant',
                content: msg.content,
            })),
            {
                role: 'user' as const,
                content: message,
            },
        ];

        // Send to AI provider
        const options: ChatCompletionOptions = {
            messages,
            model: model || conversation.model,
            systemPrompt,
        };

        const response = await provider.chat(options);

        // Save user message
        await prisma.message.create({
            data: {
                conversationId: conversation.id,
                role: 'user',
                content: message,
                tokens: response.tokens?.prompt || this.estimateTokens(message),
            },
        });

        // Save assistant response
        await prisma.message.create({
            data: {
                conversationId: conversation.id,
                role: 'assistant',
                content: response.content,
                tokens: response.tokens?.completion || this.estimateTokens(response.content),
            },
        });

        // Track usage
        await this.trackUsage(userId, providerType, response);

        return {
            conversationId: conversation.id,
            message: response.content,
            provider: providerType,
            model: response.model,
            tokens: response.tokens,
        };
    }

    /**
     * Get available models for a provider
     */
    async getAvailableModels(providerType?: string) {
        const providers = providerType
            ? [providerType]
            : AIProviderFactory.getSupportedProviders();

        const models = [];

        for (const type of providers) {
            if (!AIProviderFactory.isSupported(type)) continue;

            const apiKey = this.getProviderApiKey(type);
            if (!apiKey) continue;

            try {
                const provider = AIProviderFactory.createProvider(type, { apiKey });
                const info = provider.getInfo();

                models.push({
                    provider: info.name,
                    type: info.type,
                    models: info.models.map((model) => ({
                        id: model,
                        name: model,
                        isDefault: model === info.defaultModel,
                    })),
                });
            } catch (error) {
                // Skip provider if there's an error
                continue;
            }
        }

        return models;
    }

    /**
     * Validate provider API key
     */
    async validateProvider(providerType: string, apiKey: string): Promise<boolean> {
        if (!AIProviderFactory.isSupported(providerType)) {
            return false;
        }

        try {
            const provider = AIProviderFactory.createProvider(providerType, { apiKey });
            return await provider.validateApiKey();
        } catch (error) {
            return false;
        }
    }

    /**
     * Get provider API key from environment
     */
    private getProviderApiKey(provider: string): string | undefined {
        const keyMap: Record<string, string | undefined> = {
            openai: process.env.OPENAI_API_KEY,
            anthropic: process.env.ANTHROPIC_API_KEY,
            google: process.env.GOOGLE_AI_API_KEY,
            cohere: process.env.COHERE_API_KEY,
        };

        return keyMap[provider];
    }

    /**
     * Track usage for billing
     */
    private async trackUsage(userId: string, provider: string, response: any) {
        const tokens = response.tokens?.total || 0;
        const cost = this.calculateCost(provider, response.model, tokens);

        await prisma.usage.create({
            data: {
                userId,
                provider,
                model: response.model,
                endpoint: 'chat',
                tokens,
                cost,
            },
        });
    }

    /**
     * Calculate cost based on provider and model
     */
    private calculateCost(provider: string, model: string, tokens: number): number {
        // Simplified cost calculation (per 1K tokens)
        const costPer1K: Record<string, number> = {
            'gpt-4': 0.03,
            'gpt-3.5-turbo': 0.002,
            'claude-3-opus': 0.015,
            'claude-3-sonnet': 0.003,
            'gemini-pro': 0.00025,
        };

        const rate = costPer1K[model] || 0.001;
        return (tokens / 1000) * rate;
    }

    /**
     * Estimate token count
     */
    private estimateTokens(text: string): number {
        return Math.ceil(text.length / 4);
    }
}

export const aiService = new AIService();
