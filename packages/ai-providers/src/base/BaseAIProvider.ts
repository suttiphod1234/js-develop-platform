import {
    AIMessage,
    AIResponse,
    AIProviderConfig,
    ChatCompletionOptions,
    AIProviderType,
    AIProviderInfo,
} from '../types';

export abstract class BaseAIProvider {
    protected config: AIProviderConfig;
    protected providerType: AIProviderType;

    constructor(config: AIProviderConfig, providerType: AIProviderType) {
        this.config = config;
        this.providerType = providerType;
    }

    /**
     * Send a chat completion request
     */
    abstract chat(options: ChatCompletionOptions): Promise<AIResponse>;

    /**
     * Get provider information
     */
    abstract getInfo(): AIProviderInfo;

    /**
     * Validate API key
     */
    abstract validateApiKey(): Promise<boolean>;

    /**
     * Get available models
     */
    abstract getModels(): string[];

    /**
     * Format messages for the specific provider
     */
    protected abstract formatMessages(messages: AIMessage[]): any;

    /**
     * Parse response from the specific provider
     */
    protected abstract parseResponse(response: any, modelName?: string): AIResponse;

    /**
     * Calculate token count (approximate)
     */
    protected estimateTokens(text: string): number {
        // Simple estimation: ~4 characters per token
        return Math.ceil(text.length / 4);
    }

    /**
     * Get provider type
     */
    getProviderType(): AIProviderType {
        return this.providerType;
    }

    /**
     * Update configuration
     */
    updateConfig(config: Partial<AIProviderConfig>): void {
        this.config = { ...this.config, ...config };
    }
}
