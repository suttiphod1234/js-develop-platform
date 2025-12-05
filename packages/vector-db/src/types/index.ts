export interface VectorMetadata {
    text: string;
    source?: string;
    userId?: string;
    conversationId?: string;
    timestamp?: number;
    [key: string]: any;
}

export interface Vector {
    id: string;
    values: number[];
    metadata: VectorMetadata;
}

export interface QueryResult {
    id: string;
    score: number;
    metadata: VectorMetadata;
}

export interface VectorDBConfig {
    apiKey: string;
    environment?: string;
    indexName?: string;
}

export interface UpsertOptions {
    namespace?: string;
    batchSize?: number;
}

export interface QueryOptions {
    topK?: number;
    namespace?: string;
    filter?: Record<string, any>;
    includeMetadata?: boolean;
}
