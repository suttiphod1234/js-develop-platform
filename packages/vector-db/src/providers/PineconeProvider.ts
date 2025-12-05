import { Pinecone } from '@pinecone-database/pinecone';
import { Vector, QueryResult, VectorDBConfig, UpsertOptions, QueryOptions } from '../types';

export class PineconeProvider {
    private client: Pinecone;
    private indexName: string;

    constructor(config: VectorDBConfig) {
        this.client = new Pinecone({
            apiKey: config.apiKey,
        });
        this.indexName = config.indexName || 'js-develop';
    }

    /**
     * Upsert vectors to Pinecone
     */
    async upsert(vectors: Vector[], options: UpsertOptions = {}): Promise<void> {
        const index = this.client.index(this.indexName);
        const namespace = options.namespace || 'default';
        const batchSize = options.batchSize || 100;

        // Process in batches
        for (let i = 0; i < vectors.length; i += batchSize) {
            const batch = vectors.slice(i, i + batchSize);
            await index.namespace(namespace).upsert(batch);
        }
    }

    /**
     * Query similar vectors
     */
    async query(
        vector: number[],
        options: QueryOptions = {}
    ): Promise<QueryResult[]> {
        const index = this.client.index(this.indexName);
        const namespace = options.namespace || 'default';

        const response = await index.namespace(namespace).query({
            vector,
            topK: options.topK || 5,
            filter: options.filter,
            includeMetadata: options.includeMetadata !== false,
        });

        return response.matches?.map((match) => ({
            id: match.id,
            score: match.score || 0,
            metadata: match.metadata as any,
        })) || [];
    }

    /**
     * Delete vectors by IDs
     */
    async delete(ids: string[], namespace?: string): Promise<void> {
        const index = this.client.index(this.indexName);
        const ns = namespace || 'default';
        await index.namespace(ns).deleteMany(ids);
    }

    /**
     * Delete all vectors in a namespace
     */
    async deleteAll(namespace?: string): Promise<void> {
        const index = this.client.index(this.indexName);
        const ns = namespace || 'default';
        await index.namespace(ns).deleteAll();
    }

    /**
     * Fetch vectors by IDs
     */
    async fetch(ids: string[], namespace?: string): Promise<Vector[]> {
        const index = this.client.index(this.indexName);
        const ns = namespace || 'default';

        const response = await index.namespace(ns).fetch(ids);

        return Object.entries(response.records || {}).map(([id, record]) => ({
            id,
            values: record.values,
            metadata: record.metadata as any,
        }));
    }

    /**
     * Get index stats
     */
    async getStats(namespace?: string) {
        const index = this.client.index(this.indexName);
        const stats = await index.describeIndexStats();

        if (namespace) {
            return stats.namespaces?.[namespace];
        }

        return stats;
    }
}
