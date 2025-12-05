import Anthropic from '@anthropic-ai/sdk';
import { BaseAIProvider } from '../base/BaseAIProvider';
import {
    AIMessage,
    AIResponse,
    AIProviderConfig,
    ChatCompletionOptions,
    AIProviderInfo,
} from '../types';

export class AnthropicProvider extends BaseAIProvider {
    private client: Anthropic;
    private readonly models = [
        'claude-3-opus-20240229',
        'claude-3-sonnet-20240229',
        'claude-3-haiku-20240307',
        'claude-2.1',
        'claude-2.0',
    ];

    constructor(config: AIProviderConfig) {
        super(config, 'anthropic');
        this.client = new Anthropic({
            apiKey: config.apiKey,
        });
    }

    async chat(options: ChatCompletionOptions): Promise<AIResponse> {
        const messages = this.formatMessages(options.messages);
        const systemPrompt = options.systemPrompt || 'You are a helpful AI assistant.';

        const response = await this.client.messages.create({
            model: options.model || this.config.model || 'claude-3-opus-20240229',
            max_tokens: options.maxTokens ?? this.config.maxTokens ?? 4096,
            temperature: options.temperature ?? this.config.temperature ?? 0.7,
            top_p: options.topP ?? this.config.topP,
            system: systemPrompt,
            messages,
        });

        return this.parseResponse(response);
    }

    async validateApiKey(): Promise<boolean> {
        try {
            await this.client.messages.create({
                model: 'claude-3-haiku-20240307',
                max_tokens: 10,
                messages: [{ role: 'user', content: 'Hi' }],
            });
            return true;
        } catch (error) {
            return false;
        }
    }

    getModels(): string[] {
        return this.models;
    }

    getInfo(): AIProviderInfo {
        return {
            name: 'Anthropic Claude',
            type: 'anthropic',
            models: this.models,
            defaultModel: 'claude-3-opus-20240229',
        };
    }

    protected formatMessages(messages: AIMessage[]): any[] {
        // Filter out system messages as Anthropic handles them separately
        return messages
            .filter((msg) => msg.role !== 'system')
            .map((msg) => ({
                role: msg.role === 'assistant' ? 'assistant' : 'user',
                content: msg.content,
            }));
    }

    protected parseResponse(response: any): AIResponse {
        const content = response.content[0];

        return {
            content: content.type === 'text' ? content.text : '',
            model: response.model,
            provider: 'anthropic',
            tokens: {
                prompt: response.usage.input_tokens,
                completion: response.usage.output_tokens,
                total: response.usage.input_tokens + response.usage.output_tokens,
            },
            finishReason: response.stop_reason,
            metadata: {
                id: response.id,
                type: response.type,
            },
        };
    }
}
