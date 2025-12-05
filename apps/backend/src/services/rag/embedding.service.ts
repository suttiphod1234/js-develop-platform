import OpenAI from 'openai';

export class EmbeddingService {
    private openai: OpenAI;
    private model: string;

    constructor(apiKey: string, model: string = 'text-embedding-3-small') {
        this.openai = new OpenAI({ apiKey });
        this.model = model;
    }

    /**
     * Generate embeddings for a single text
     */
    async embed(text: string): Promise<number[]> {
        const response = await this.openai.embeddings.create({
            model: this.model,
            input: text,
        });

        return response.data[0].embedding;
    }

    /**
     * Generate embeddings for multiple texts
     */
    async embedBatch(texts: string[]): Promise<number[][]> {
        const response = await this.openai.embeddings.create({
            model: this.model,
            input: texts,
        });

        return response.data.map((item) => item.embedding);
    }

    /**
     * Split text into chunks
     */
    splitText(text: string, chunkSize: number = 1000, overlap: number = 200): string[] {
        const chunks: string[] = [];
        let start = 0;

        while (start < text.length) {
            const end = Math.min(start + chunkSize, text.length);
            chunks.push(text.slice(start, end));
            start += chunkSize - overlap;
        }

        return chunks;
    }

    /**
     * Process document into chunks with embeddings
     */
    async processDocument(
        text: string,
        metadata: Record<string, any> = {}
    ): Promise<Array<{ text: string; embedding: number[]; metadata: any }>> {
        const chunks = this.splitText(text);
        const embeddings = await this.embedBatch(chunks);

        return chunks.map((chunk, index) => ({
            text: chunk,
            embedding: embeddings[index],
            metadata: {
                ...metadata,
                chunkIndex: index,
                totalChunks: chunks.length,
            },
        }));
    }
}

export const embeddingService = new EmbeddingService(
    process.env.OPENAI_API_KEY || ''
);
