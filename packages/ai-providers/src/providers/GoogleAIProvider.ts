import { GoogleGenerativeAI } from '@google/generative-ai';
import { BaseAIProvider } from '../base/BaseAIProvider';
import {
    AIMessage,
    AIResponse,
    AIProviderConfig,
    ChatCompletionOptions,
    AIProviderInfo,
} from '../types';

export class GoogleAIProvider extends BaseAIProvider {
    private client: GoogleGenerativeAI;
    private readonly models = [
        'gemini-pro',
        'gemini-pro-vision',
        'gemini-1.5-pro',
        'gemini-1.5-flash',
    ];

    constructor(config: AIProviderConfig) {
        super(config, 'google');
        this.client = new GoogleGenerativeAI(config.apiKey);
    }

    async chat(options: ChatCompletionOptions): Promise<AIResponse> {
        const modelName = options.model || this.config.model || 'gemini-pro';
        const model = this.client.getGenerativeModel({ model: modelName });

        // Format messages for Gemini
        const history = this.formatMessages(options.messages.slice(0, -1));
        const lastMessage = options.messages[options.messages.length - 1];

        // Start chat with history
        const chat = model.startChat({
            history,
            generationConfig: {
                temperature: options.temperature ?? this.config.temperature ?? 0.7,
                maxOutputTokens: options.maxTokens ?? this.config.maxTokens,
                topP: options.topP ?? this.config.topP,
            },
        });

        // Send the last message
        const result = await chat.sendMessage(lastMessage.content);
        const response = await result.response;

        return this.parseResponse(response, modelName);
    }

    async validateApiKey(): Promise<boolean> {
        try {
            const model = this.client.getGenerativeModel({ model: 'gemini-pro' });
            await model.generateContent('Hi');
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
            name: 'Google AI (Gemini)',
            type: 'google',
            models: this.models,
            defaultModel: 'gemini-pro',
        };
    }

    protected formatMessages(messages: AIMessage[]): any[] {
        return messages
            .filter((msg) => msg.role !== 'system')
            .map((msg) => ({
                role: msg.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: msg.content }],
            }));
    }

    protected parseResponse(response: any, modelName: string): AIResponse {
        const text = response.text();

        // Estimate tokens (Gemini doesn't provide exact counts in all cases)
        const promptTokens = this.estimateTokens(text);
        const completionTokens = this.estimateTokens(text);

        return {
            content: text,
            model: modelName,
            provider: 'google',
            tokens: {
                prompt: promptTokens,
                completion: completionTokens,
                total: promptTokens + completionTokens,
            },
            finishReason: 'stop',
            metadata: {
                candidates: response.candidates?.length || 0,
            },
        };
    }
}
