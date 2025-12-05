import { BaseAIProvider } from './base/BaseAIProvider';
import { OpenAIProvider } from './providers/OpenAIProvider';
import { AnthropicProvider } from './providers/AnthropicProvider';
import { GoogleAIProvider } from './providers/GoogleAIProvider';
import { AIProviderType, AIProviderConfig } from './types';

export class AIProviderFactory {
    /**
     * Create an AI provider instance
     */
    static createProvider(
        type: AIProviderType,
        config: AIProviderConfig
    ): BaseAIProvider {
        switch (type) {
            case 'openai':
                return new OpenAIProvider(config);
            case 'anthropic':
                return new AnthropicProvider(config);
            case 'google':
                return new GoogleAIProvider(config);
            default:
                throw new Error(`Unsupported AI provider type: ${type}`);
        }
    }

    /**
     * Get all supported provider types
     */
    static getSupportedProviders(): AIProviderType[] {
        return ['openai', 'anthropic', 'google'];
    }

    /**
     * Check if a provider type is supported
     */
    static isSupported(type: string): type is AIProviderType {
        return ['openai', 'anthropic', 'google'].includes(type);
    }
}

// Export everything
export * from './types';
export * from './base/BaseAIProvider';
export * from './providers/OpenAIProvider';
export * from './providers/AnthropicProvider';
export * from './providers/GoogleAIProvider';
