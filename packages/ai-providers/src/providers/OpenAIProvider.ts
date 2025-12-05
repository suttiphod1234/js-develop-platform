import OpenAI from 'openai';
import { BaseAIProvider } from '../base/BaseAIProvider';
import {
    AIMessage,
    AIResponse,
    AIProviderConfig,
    ChatCompletionOptions,
    AIProviderInfo,
} from '../types';

export class OpenAIProvider extends BaseAIProvider {
    private client: OpenAI;
    private readonly models = [
        'gpt-4-turbo-preview',
        'gpt-4',
        'gpt-4-32k',
        'gpt-3.5-turbo',
        'gpt-3.5-turbo-16k',
    ];

    constructor(config: AIProviderConfig) {
        super(config, 'openai');
        this.client = new OpenAI({
            apiKey: config.apiKey,
        });
    }

    async chat(options: ChatCompletionOptions): Promise<AIResponse> {
        const messages = this.formatMessages(options.messages);

        // Add system prompt if provided
        if (options.systemPrompt) {
            messages.unshift({
                role: 'system',
                content: options.systemPrompt,
            });
        }

        const response = await this.client.chat.completions.create({
            model: options.model || this.config.model || 'gpt-4-turbo-preview',
            messages,
            temperature: options.temperature ?? this.config.temperature ?? 0.7,
            max_tokens: options.maxTokens ?? this.config.maxTokens,
            top_p: options.topP ?? this.config.topP,
            stream: options.stream ?? this.config.stream ?? false,
        });

        return this.parseResponse(response);
    }

    async validateApiKey(): Promise<boolean> {
        try {
            await this.client.models.list();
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
            name: 'OpenAI',
            type: 'openai',
            models: this.models,
            defaultModel: 'gpt-4-turbo-preview',
        };
    }

    protected formatMessages(messages: AIMessage[]): any[] {
        return messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
        }));
    }

    protected parseResponse(response: any): AIResponse {
        const choice = response.choices[0];
        const usage = response.usage;

        return {
            content: choice.message.content || '',
            model: response.model,
            provider: 'openai',
            tokens: usage
                ? {
                    prompt: usage.prompt_tokens,
                    completion: usage.completion_tokens,
                    total: usage.total_tokens,
                }
                : undefined,
            finishReason: choice.finish_reason,
            metadata: {
                id: response.id,
                created: response.created,
            },
        };
    }
}
