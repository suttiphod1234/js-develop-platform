'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Bot, Code2, Zap, Shield, Globe, Sparkles, ArrowRight, Check } from 'lucide-react'

export default function HomePage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 glass-dark border-b border-white/10">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Bot className="w-8 h-8 text-primary-400" />
                        <span className="text-2xl font-bold text-white">JS-Develop</span>
                    </div>
                    <div className="hidden md:flex items-center gap-8">
                        <Link href="#features" className="text-gray-300 hover:text-white transition">Features</Link>
                        <Link href="#pricing" className="text-gray-300 hover:text-white transition">Pricing</Link>
                        <Link href="/docs" className="text-gray-300 hover:text-white transition">Docs</Link>
                        <Link href="/dashboard" className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition">
                            Get Started
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-6">
                <div className="max-w-7xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500/10 border border-primary-500/20 rounded-full mb-8">
                            <Sparkles className="w-4 h-4 text-primary-400" />
                            <span className="text-primary-300 text-sm font-medium">Multi-Provider AI Platform</span>
                        </div>

                        <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
                            Build with{' '}
                            <span className="text-gradient animate-gradient">
                                Any AI Provider
                            </span>
                        </h1>

                        <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-12">
                            Integrate OpenAI, Anthropic, Google AI, and more with a single unified API.
                            Build powerful AI applications without vendor lock-in.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link
                                href="/dashboard"
                                className="group px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition flex items-center justify-center gap-2"
                            >
                                Start Building Free
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition" />
                            </Link>
                            <Link
                                href="/docs"
                                className="px-8 py-4 glass text-white rounded-lg font-semibold hover:bg-white/20 transition"
                            >
                                View Documentation
                            </Link>
                        </div>

                        {/* Code Preview */}
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="mt-16 max-w-4xl mx-auto"
                        >
                            <div className="glass-dark rounded-2xl p-6 text-left">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                </div>
                                <pre className="text-sm text-gray-300 font-mono overflow-x-auto">
                                    {`const response = await fetch('https://api.js-develop.com/v1/ai/chat', {
  method: 'POST',
  headers: {
    'X-API-Key': 'your-api-key',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    message: 'Hello, AI!',
    provider: 'openai', // or 'anthropic', 'google', 'cohere'
    model: 'gpt-4'
  })
});`}
                                </pre>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                            Everything You Need
                        </h2>
                        <p className="text-xl text-gray-400">
                            Powerful features to build production-ready AI applications
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className="glass-dark p-8 rounded-2xl hover:bg-white/10 transition group"
                            >
                                <div className="w-12 h-12 bg-primary-500/10 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition">
                                    <feature.icon className="w-6 h-6 text-primary-400" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                                <p className="text-gray-400">{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Providers Section */}
            <section className="py-20 px-6 bg-white/5">
                <div className="max-w-7xl mx-auto text-center">
                    <h2 className="text-4xl font-bold text-white mb-4">
                        Support for All Major AI Providers
                    </h2>
                    <p className="text-xl text-gray-400 mb-12">
                        Switch between providers seamlessly or use multiple at once
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {providers.map((provider, index) => (
                            <div key={index} className="glass-dark p-6 rounded-xl hover:scale-105 transition">
                                <div className="text-3xl font-bold text-white mb-2">{provider.name}</div>
                                <div className="text-sm text-gray-400">{provider.models}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-6">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        viewport={{ once: true }}
                        className="glass-dark p-12 rounded-3xl border border-primary-500/20"
                    >
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                            Ready to Build Something Amazing?
                        </h2>
                        <p className="text-xl text-gray-400 mb-8">
                            Get started with our free tier. No credit card required.
                        </p>
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-2 px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition"
                        >
                            Start Building Now
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/10 py-12 px-6">
                <div className="max-w-7xl mx-auto text-center text-gray-400">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <Bot className="w-6 h-6 text-primary-400" />
                        <span className="text-xl font-bold text-white">JS-Develop</span>
                    </div>
                    <p>© 2024 JS-Develop. All rights reserved.</p>
                </div>
            </footer>
        </div>
    )
}

const features = [
    {
        icon: Code2,
        title: 'Unified API',
        description: 'One API for all AI providers. Switch between OpenAI, Anthropic, Google AI seamlessly.'
    },
    {
        icon: Zap,
        title: 'Lightning Fast',
        description: 'Optimized infrastructure with Redis caching and efficient request handling.'
    },
    {
        icon: Shield,
        title: 'Secure & Reliable',
        description: 'Enterprise-grade security with API key management and rate limiting.'
    },
    {
        icon: Globe,
        title: 'Global CDN',
        description: 'Low latency worldwide with distributed infrastructure.'
    },
    {
        icon: Bot,
        title: 'Agent Support',
        description: 'Build complex AI agents with conversation history and context management.'
    },
    {
        icon: Sparkles,
        title: 'Developer First',
        description: 'Comprehensive documentation, SDKs, and playground for testing.'
    }
]

const providers = [
    { name: 'OpenAI', models: 'GPT-4, GPT-3.5' },
    { name: 'Anthropic', models: 'Claude 3 Opus' },
    { name: 'Google AI', models: 'Gemini Pro' },
    { name: 'Cohere', models: 'Command R+' }
]
