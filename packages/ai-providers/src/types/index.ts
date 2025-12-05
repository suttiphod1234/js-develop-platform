export interface AIMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

export interface AIResponse {
    content: string;
    model: string;
    provider: string;
    tokens?: {
        prompt: number;
        completion: number;
        total: number;
    };
    finishReason?: string;
    metadata?: Record<string, any>;
}

export interface AIProviderConfig {
    apiKey: string;
    model?: string;
    temperature?: number;
    maxTokens?: number;
    topP?: number;
    stream?: boolean;
}

export interface ChatCompletionOptions {
    messages: AIMessage[];
    model?: string;
    temperature?: number;
    maxTokens?: number;
    topP?: number;
    stream?: boolean;
    systemPrompt?: string;
}

export type AIProviderType = 'openai' | 'anthropic' | 'google' | 'cohere';

export interface AIProviderInfo {
    name: string;
    type: AIProviderType;
    models: string[];
    defaultModel: string;
}
