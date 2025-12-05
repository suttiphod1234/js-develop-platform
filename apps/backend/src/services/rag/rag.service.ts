import { PineconeProvider } from 'vector-db';
import { embeddingService } from './embedding.service';
import { AppError } from '../../middleware/error.middleware';

interface DocumentInput {
    content: string;
    metadata?: {
        source?: string;
        title?: string;
        userId?: string;
        [key: string]: any;
    };
}

export class RAGService {
    private vectorDB: PineconeProvider | null = null;
    private isEnabled: boolean;

    constructor() {
        const apiKey = process.env.PINECONE_API_KEY;
        this.isEnabled = !!apiKey;

        if (this.isEnabled) {
            this.vectorDB = new PineconeProvider({
                apiKey: apiKey!,
                indexName: process.env.PINECONE_INDEX || 'js-develop',
            });
        }
    }

    private checkEnabled() {
        if (!this.isEnabled || !this.vectorDB) {
            throw new AppError('RAG service is not configured. Please set PINECONE_API_KEY in environment variables.', 503);
        }
    }

    /**
     * Add document to knowledge base
     */
    async addDocument(userId: string, document: DocumentInput) {
        this.checkEnabled();
        const { content, metadata = {} } = document;

        // Process document into chunks with embeddings
        const chunks = await embeddingService.processDocument(content, {
            ...metadata,
            userId,
            timestamp: Date.now(),
        });

        // Prepare vectors for upsert
        const vectors = chunks.map((chunk, index) => ({
            id: `${userId}-${Date.now()}-${index}`,
            values: chunk.embedding,
            metadata: {
                text: chunk.text,
                ...chunk.metadata,
            },
        }));

        // Upsert to vector database
        await this.vectorDB!.upsert(vectors, {
            namespace: userId,
        });

        return {
            documentId: `${userId}-${Date.now()}`,
            chunksCreated: chunks.length,
            message: 'Document added successfully',
        };
    }

    /**
     * Search for relevant context
     */
    async search(userId: string, query: string, topK: number = 5) {
        this.checkEnabled();
        // Generate query embedding
        const queryEmbedding = await embeddingService.embed(query);

        // Search in vector database
        const results = await this.vectorDB!.query(queryEmbedding, {
            topK,
            namespace: userId,
            includeMetadata: true,
        });

        return results.map((result) => ({
            text: result.metadata.text,
            score: result.score,
            source: result.metadata.source,
            metadata: result.metadata,
        }));
    }

    /**
     * Generate AI response with RAG
     */
    async generateWithContext(
        userId: string,
        query: string,
        aiProvider: any,
        options: { topK?: number; systemPrompt?: string } = {}
    ) {
        this.checkEnabled();
        // Search for relevant context
        const context = await this.search(userId, query, options.topK || 3);

        if (context.length === 0) {
            throw new AppError('No relevant context found in knowledge base', 404);
        }

        // Build context string
        const contextText = context
            .map((item, index) => `[${index + 1}] ${item.text}`)
            .join('\n\n');

        // Build enhanced prompt
        const enhancedPrompt = `Context from knowledge base:\n\n${contextText}\n\nUser question: ${query}\n\nPlease answer the question based on the provided context.`;

        // Generate response using AI provider
        const response = await aiProvider.chat({
            messages: [
                {
                    role: 'user',
                    content: enhancedPrompt,
                },
            ],
            systemPrompt: options.systemPrompt || 'You are a helpful assistant that answers questions based on the provided context.',
        });

        return {
            answer: response.content,
            context: context.map((c) => ({
                text: c.text.substring(0, 200) + '...',
                score: c.score,
                source: c.source,
            })),
            tokens: response.tokens,
        };
    }

    /**
     * Delete user's documents
     */
    async deleteUserDocuments(userId: string) {
        this.checkEnabled();
        await this.vectorDB!.deleteAll(userId);
        return { message: 'All documents deleted successfully' };
    }

    /**
     * Get user's knowledge base stats
     */
    async getStats(userId: string) {
        this.checkEnabled();
        const stats = await this.vectorDB!.getStats(userId);
        return {
            vectorCount: stats?.vectorCount || 0,
            namespace: userId,
        };
    }
}

export const ragService = new RAGService();

