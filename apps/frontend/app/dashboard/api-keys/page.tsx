'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Copy, Check, Eye, EyeOff, Trash2, Edit } from 'lucide-react'

export default function APIKeysPage() {
    const [showKey, setShowKey] = useState<Record<string, boolean>>({})
    const [copied, setCopied] = useState('')

    const apiKeys = [
        {
            id: '1',
            name: 'Production Key',
            key: 'jsd_prod_1234567890abcdef',
            created: '2024-01-15',
            lastUsed: '2 hours ago',
            requests: 12543
        },
        {
            id: '2',
            name: 'Development Key',
            key: 'jsd_dev_abcdef1234567890',
            created: '2024-01-10',
            lastUsed: '1 day ago',
            requests: 3421
        },
        {
            id: '3',
            name: 'Testing Key',
            key: 'jsd_test_fedcba0987654321',
            created: '2024-01-05',
            lastUsed: '3 days ago',
            requests: 156
        }
    ]

    const copyKey = (key: string) => {
        navigator.clipboard.writeText(key)
        setCopied(key)
        setTimeout(() => setCopied(''), 2000)
    }

    const toggleShow = (id: string) => {
        setShowKey(prev => ({ ...prev, [id]: !prev[id] }))
    }

    const maskKey = (key: string) => {
        return key.substring(0, 8) + '••••••••••••••••'
    }

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">API Keys</h1>
                    <p className="text-gray-400">Manage your API keys for authentication</p>
                </div>
                <button className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Create New Key
                </button>
            </div>

            {/* API Keys List */}
            <div className="space-y-4">
                {apiKeys.map((apiKey, index) => (
                    <motion.div
                        key={apiKey.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass-dark p-6 rounded-xl border border-white/10 hover:border-white/20 transition"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="text-lg font-semibold text-white mb-1">{apiKey.name}</h3>
                                <p className="text-sm text-gray-400">Created {apiKey.created}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button className="p-2 text-gray-400 hover:text-white transition">
                                    <Edit className="w-5 h-5" />
                                </button>
                                <button className="p-2 text-red-400 hover:text-red-300 transition">
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* API Key Display */}
                        <div className="bg-black/30 p-4 rounded-lg mb-4">
                            <div className="flex items-center justify-between">
                                <code className="text-primary-400 font-mono text-sm">
                                    {showKey[apiKey.id] ? apiKey.key : maskKey(apiKey.key)}
                                </code>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => toggleShow(apiKey.id)}
                                        className="p-2 text-gray-400 hover:text-white transition"
                                    >
                                        {showKey[apiKey.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                    <button
                                        onClick={() => copyKey(apiKey.key)}
                                        className="p-2 text-gray-400 hover:text-white transition"
                                    >
                                        {copied === apiKey.key ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-400 mb-1">Last Used</p>
                                <p className="text-white font-semibold">{apiKey.lastUsed}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-400 mb-1">Total Requests</p>
                                <p className="text-white font-semibold">{apiKey.requests.toLocaleString()}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Usage Warning */}
            <div className="glass-dark p-6 rounded-xl border border-orange-500/20 bg-orange-500/5">
                <h3 className="text-orange-400 font-semibold mb-2">⚠️ Security Notice</h3>
                <p className="text-gray-300 text-sm">
                    Keep your API keys secure. Never share them publicly or commit them to version control.
                    If you believe a key has been compromised, delete it immediately and create a new one.
                </p>
            </div>
        </div>
    )
}
