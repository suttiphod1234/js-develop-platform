'use client'

import { motion } from 'framer-motion'
import { MessageSquare, Clock, Trash2 } from 'lucide-react'
import Link from 'next/link'

export default function ConversationsPage() {
    const conversations = [
        {
            id: '1',
            title: 'Building a REST API with Node.js',
            provider: 'OpenAI GPT-4',
            messages: 24,
            lastMessage: 'How do I implement authentication?',
            updatedAt: '2 hours ago'
        },
        {
            id: '2',
            title: 'React Best Practices',
            provider: 'Claude 3 Opus',
            messages: 15,
            lastMessage: 'What about state management?',
            updatedAt: '5 hours ago'
        },
        {
            id: '3',
            title: 'Database Design Tips',
            provider: 'Gemini Pro',
            messages: 8,
            lastMessage: 'Should I use SQL or NoSQL?',
            updatedAt: '1 day ago'
        },
        {
            id: '4',
            title: 'TypeScript Advanced Types',
            provider: 'OpenAI GPT-4',
            messages: 32,
            lastMessage: 'Explain conditional types',
            updatedAt: '2 days ago'
        }
    ]

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Conversations</h1>
                <p className="text-gray-400">Browse your chat history</p>
            </div>

            {/* Conversations List */}
            <div className="space-y-4">
                {conversations.map((conv, index) => (
                    <motion.div
                        key={conv.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Link
                            href={`/dashboard/conversations/${conv.id}`}
                            className="block glass-dark p-6 rounded-xl border border-white/10 hover:border-primary-500/50 transition group"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-white group-hover:text-primary-400 transition mb-2">
                                        {conv.title}
                                    </h3>
                                    <p className="text-gray-400 text-sm line-clamp-1">{conv.lastMessage}</p>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.preventDefault()
                                        // Handle delete
                                    }}
                                    className="p-2 text-gray-400 hover:text-red-400 transition"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="flex items-center gap-6 text-sm">
                                <div className="flex items-center gap-2 text-gray-400">
                                    <MessageSquare className="w-4 h-4" />
                                    <span>{conv.messages} messages</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-400">
                                    <Clock className="w-4 h-4" />
                                    <span>{conv.updatedAt}</span>
                                </div>
                                <div className="px-3 py-1 bg-primary-500/10 text-primary-400 rounded-full text-xs font-semibold">
                                    {conv.provider}
                                </div>
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </div>

            {/* Empty State (if no conversations) */}
            {conversations.length === 0 && (
                <div className="glass-dark p-12 rounded-xl border border-white/10 text-center">
                    <MessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No conversations yet</h3>
                    <p className="text-gray-400 mb-6">Start chatting in the playground to create your first conversation</p>
                    <Link
                        href="/playground"
                        className="inline-block px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition"
                    >
                        Go to Playground
                    </Link>
                </div>
            )}
        </div>
    )
}
