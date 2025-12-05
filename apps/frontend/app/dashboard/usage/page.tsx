'use client'

import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, DollarSign, Calendar } from 'lucide-react'

export default function UsagePage() {
    const usageData = [
        { date: 'Jan 1', requests: 450, cost: 2.50 },
        { date: 'Jan 2', requests: 520, cost: 3.20 },
        { date: 'Jan 3', requests: 380, cost: 2.10 },
        { date: 'Jan 4', requests: 690, cost: 4.50 },
        { date: 'Jan 5', requests: 580, cost: 3.80 },
    ]

    const providerBreakdown = [
        { provider: 'OpenAI GPT-4', requests: 8543, cost: 15.20, percentage: 68 },
        { provider: 'Claude 3 Opus', requests: 2890, cost: 6.50, percentage: 23 },
        { provider: 'Gemini Pro', requests: 1110, cost: 2.80, percentage: 9 },
    ]

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Usage & Billing</h1>
                <p className="text-gray-400">Track your API usage and costs</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-dark p-6 rounded-xl border border-white/10"
                >
                    <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                            <BarChart3 className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-green-400 text-sm font-semibold">+12.5%</span>
                    </div>
                    <p className="text-gray-400 text-sm mb-1">Total Requests</p>
                    <p className="text-3xl font-bold text-white">12,543</p>
                    <p className="text-gray-500 text-sm mt-2">This month</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-dark p-6 rounded-xl border border-white/10"
                >
                    <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-green-400 text-sm font-semibold">+8.1%</span>
                    </div>
                    <p className="text-gray-400 text-sm mb-1">Total Cost</p>
                    <p className="text-3xl font-bold text-white">$24.50</p>
                    <p className="text-gray-500 text-sm mt-2">This month</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-dark p-6 rounded-xl border border-white/10"
                >
                    <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-green-400 text-sm font-semibold">+15.3%</span>
                    </div>
                    <p className="text-gray-400 text-sm mb-1">Avg. Daily</p>
                    <p className="text-3xl font-bold text-white">418</p>
                    <p className="text-gray-500 text-sm mt-2">Requests per day</p>
                </motion.div>
            </div>

            {/* Usage Chart */}
            <div className="glass-dark p-6 rounded-xl border border-white/10">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white">Daily Usage</h2>
                    <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-gray-400" />
                        <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm">
                            <option>Last 7 days</option>
                            <option>Last 30 days</option>
                            <option>Last 90 days</option>
                        </select>
                    </div>
                </div>

                {/* Simple Bar Chart */}
                <div className="space-y-4">
                    {usageData.map((day, index) => (
                        <div key={index} className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-400">{day.date}</span>
                                <div className="flex items-center gap-4">
                                    <span className="text-white">{day.requests} requests</span>
                                    <span className="text-green-400">${day.cost.toFixed(2)}</span>
                                </div>
                            </div>
                            <div className="w-full bg-white/5 rounded-full h-2">
                                <div
                                    className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2 rounded-full transition-all"
                                    style={{ width: `${(day.requests / 700) * 100}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Provider Breakdown */}
            <div className="glass-dark p-6 rounded-xl border border-white/10">
                <h2 className="text-xl font-bold text-white mb-6">Provider Breakdown</h2>
                <div className="space-y-4">
                    {providerBreakdown.map((item, index) => (
                        <div key={index} className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-white font-medium">{item.provider}</span>
                                <div className="flex items-center gap-4 text-sm">
                                    <span className="text-gray-400">{item.requests.toLocaleString()} requests</span>
                                    <span className="text-green-400">${item.cost.toFixed(2)}</span>
                                </div>
                            </div>
                            <div className="w-full bg-white/5 rounded-full h-2">
                                <div
                                    className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2 rounded-full"
                                    style={{ width: `${item.percentage}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Billing Info */}
            <div className="glass-dark p-6 rounded-xl border border-white/10">
                <h2 className="text-xl font-bold text-white mb-4">Billing Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <p className="text-gray-400 text-sm mb-2">Current Plan</p>
                        <p className="text-white font-semibold text-lg">Free Tier</p>
                        <p className="text-gray-500 text-sm mt-1">10,000 requests/month included</p>
                    </div>
                    <div>
                        <p className="text-gray-400 text-sm mb-2">Next Billing Date</p>
                        <p className="text-white font-semibold text-lg">February 1, 2024</p>
                        <p className="text-gray-500 text-sm mt-1">Estimated: $24.50</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
