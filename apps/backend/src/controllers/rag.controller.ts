import { Response } from 'express';
import { ragService } from '../services/rag/rag.service';
import { AIProviderFactory } from 'ai-providers';
import { asyncHandler } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

export class RAGController {
    /**
     * Add document to knowledge base
     */
    addDocument = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { content, metadata } = req.body;

        const result = await ragService.addDocument(userId, {
            content,
            metadata,
        });

        res.status(201).json({
            status: 'success',
            data: result,
        });
    });

    /**
     * Search knowledge base
     */
    search = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { query, topK } = req.body;

        const results = await ragService.search(userId, query, topK);

        res.json({
            status: 'success',
            data: { results },
        });
    });

    /**
     * Generate AI response with RAG
     */
    generateWithRAG = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;
        const { query, provider = 'openai', model, topK, systemPrompt } = req.body;

        // Get provider API key
        const apiKey = process.env[`${provider.toUpperCase()}_API_KEY`];
        if (!apiKey) {
            throw new Error(`API key not configured for provider: ${provider}`);
        }

        // Create AI provider
        const aiProvider = AIProviderFactory.createProvider(provider, {
            apiKey,
            model,
        });

        const result = await ragService.generateWithContext(
            userId,
            query,
            aiProvider,
            { topK, systemPrompt }
        );

        res.json({
            status: 'success',
            data: result,
        });
    });

    /**
     * Delete all documents
     */
    deleteDocuments = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;

        const result = await ragService.deleteUserDocuments(userId);

        res.json({
            status: 'success',
            data: result,
        });
    });

    /**
     * Get knowledge base stats
     */
    getStats = asyncHandler(async (req: AuthRequest, res: Response) => {
        const userId = req.user!.id;

        const stats = await ragService.getStats(userId);

        res.json({
            status: 'success',
            data: stats,
        });
    });
}

export const ragController = new RAGController();
