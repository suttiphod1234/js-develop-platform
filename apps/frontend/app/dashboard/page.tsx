'use client'

import { motion } from 'framer-motion'
import {
    TrendingUp,
    MessageSquare,
    Key,
    DollarSign,
    ArrowRight,
    Sparkles
} from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
    const stats = [
        {
            name: 'Total Requests',
            value: '12,543',
            change: '+12.5%',
            icon: TrendingUp,
            color: 'from-blue-500 to-cyan-500'
        },
        {
            name: 'Conversations',
            value: '89',
            change: '+5.2%',
            icon: MessageSquare,
            color: 'from-purple-500 to-pink-500'
        },
        {
            name: 'API Keys',
            value: '3',
            change: '0%',
            icon: Key,
            color: 'from-orange-500 to-red-500'
        },
        {
            name: 'Total Cost',
            value: '$24.50',
            change: '+8.1%',
            icon: DollarSign,
            color: 'from-green-500 to-emerald-500'
        }
    ]

    const recentActivity = [
        { action: 'Chat completion', provider: 'OpenAI GPT-4', time: '2 minutes ago', tokens: 1250 },
        { action: 'Chat completion', provider: 'Claude 3 Opus', time: '15 minutes ago', tokens: 890 },
        { action: 'API key created', provider: 'Production Key', time: '1 hour ago', tokens: 0 },
        { action: 'Chat completion', provider: 'Gemini Pro', time: '2 hours ago', tokens: 650 },
    ]

    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className="glass-dark p-8 rounded-2xl border border-primary-500/20">
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">
                            Welcome to JS-Develop
                        </h1>
                        <p className="text-gray-400 text-lg">
                            Your AI-powered development platform
                        </p>
                    </div>
                    <Link
                        href="/playground"
                        className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition flex items-center gap-2"
                    >
                        <Sparkles className="w-5 h-5" />
                        Try Playground
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                    <motion.div
                        key={stat.name}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass-dark p-6 rounded-xl border border-white/10 hover:border-white/20 transition group"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition`}>
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-green-400 text-sm font-semibold">
                                {stat.change}
                            </span>
                        </div>
                        <p className="text-gray-400 text-sm mb-1">{stat.name}</p>
                        <p className="text-2xl font-bold text-white">{stat.value}</p>
                    </motion.div>
                ))}
            </div>

            {/* Recent Activity */}
            <div className="glass-dark p-6 rounded-xl border border-white/10">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white">Recent Activity</h2>
                    <Link
                        href="/dashboard/usage"
                        className="text-primary-400 hover:text-primary-300 text-sm font-semibold flex items-center gap-1"
                    >
                        View all
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                <div className="space-y-4">
                    {recentActivity.map((activity, index) => (
                        <div
                            key={index}
                            className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition"
                        >
                            <div className="flex-1">
                                <p className="text-white font-medium">{activity.action}</p>
                                <p className="text-gray-400 text-sm">{activity.provider}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-gray-400 text-sm">{activity.time}</p>
                                {activity.tokens > 0 && (
                                    <p className="text-primary-400 text-sm font-semibold">
                                        {activity.tokens} tokens
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Link
                    href="/dashboard/api-keys"
                    className="glass-dark p-6 rounded-xl border border-white/10 hover:border-primary-500/50 transition group"
                >
                    <Key className="w-8 h-8 text-primary-400 mb-4 group-hover:scale-110 transition" />
                    <h3 className="text-lg font-bold text-white mb-2">Manage API Keys</h3>
                    <p className="text-gray-400 text-sm">
                        Create and manage your API keys
                    </p>
                </Link>

                <Link
                    href="/dashboard/conversations"
                    className="glass-dark p-6 rounded-xl border border-white/10 hover:border-primary-500/50 transition group"
                >
                    <MessageSquare className="w-8 h-8 text-purple-400 mb-4 group-hover:scale-110 transition" />
                    <h3 className="text-lg font-bold text-white mb-2">View Conversations</h3>
                    <p className="text-gray-400 text-sm">
                        Browse your chat history
                    </p>
                </Link>

                <Link
                    href="/docs"
                    className="glass-dark p-6 rounded-xl border border-white/10 hover:border-primary-500/50 transition group"
                >
                    <Sparkles className="w-8 h-8 text-orange-400 mb-4 group-hover:scale-110 transition" />
                    <h3 className="text-lg font-bold text-white mb-2">Documentation</h3>
                    <p className="text-gray-400 text-sm">
                        Learn how to integrate our API
                    </p>
                </Link>
            </div>
        </div>
    )
}
