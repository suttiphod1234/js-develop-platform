'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, Copy, Check, Sparkles, Settings2 } from 'lucide-react'

export default function PlaygroundPage() {
    const [provider, setProvider] = useState('openai')
    const [model, setModel] = useState('gpt-4-turbo-preview')
    const [message, setMessage] = useState('')
    const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([])
    const [loading, setLoading] = useState(false)
    const [copied, setCopied] = useState(false)

    const providers = {
        openai: ['gpt-4-turbo-preview', 'gpt-4', 'gpt-3.5-turbo'],
        anthropic: ['claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'],
        google: ['gemini-pro', 'gemini-1.5-pro', 'gemini-1.5-flash']
    }

    const handleSend = async () => {
        if (!message.trim()) return

        const userMessage = { role: 'user', content: message }
        setMessages([...messages, userMessage])
        setMessage('')
        setLoading(true)

        // Simulate API call
        setTimeout(() => {
            const aiMessage = {
                role: 'assistant',
                content: `This is a demo response from ${provider} ${model}. In production, this would be the actual AI response.`
            }
            setMessages(prev => [...prev, aiMessage])
            setLoading(false)
        }, 1500)
    }

    const copyCode = () => {
        const code = `const response = await fetch('https://api.js-develop.com/v1/ai/chat', {
  method: 'POST',
  headers: {
    'X-API-Key': 'your-api-key',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    message: '${message || 'Hello!'}',
    provider: '${provider}',
    model: '${model}'
  })
});`

        navigator.clipboard.writeText(code)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">API Playground</h1>
                <p className="text-gray-400">Test AI models in real-time</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chat Interface */}
                <div className="lg:col-span-2 space-y-4">
                    {/* Messages */}
                    <div className="glass-dark p-6 rounded-xl border border-white/10 h-[500px] overflow-y-auto">
                        {messages.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-center">
                                <div>
                                    <Sparkles className="w-16 h-16 text-primary-400 mx-auto mb-4" />
                                    <p className="text-gray-400">Start a conversation with AI</p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {messages.map((msg, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div
                                            className={`max-w-[80%] p-4 rounded-lg ${msg.role === 'user'
                                                    ? 'bg-primary-600 text-white'
                                                    : 'bg-white/5 text-gray-200'
                                                }`}
                                        >
                                            <p className="text-sm">{msg.content}</p>
                                        </div>
                                    </motion.div>
                                ))}
                                {loading && (
                                    <div className="flex justify-start">
                                        <div className="bg-white/5 p-4 rounded-lg">
                                            <div className="flex gap-2">
                                                <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" />
                                                <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-100" />
                                                <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-200" />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Input */}
                    <div className="glass-dark p-4 rounded-xl border border-white/10">
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Type your message..."
                                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
                            />
                            <button
                                onClick={handleSend}
                                disabled={loading || !message.trim()}
                                className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition flex items-center gap-2 disabled:opacity-50"
                            >
                                <Send className="w-5 h-5" />
                                Send
                            </button>
                        </div>
                    </div>
                </div>

                {/* Settings Panel */}
                <div className="space-y-4">
                    {/* Model Selection */}
                    <div className="glass-dark p-6 rounded-xl border border-white/10">
                        <div className="flex items-center gap-2 mb-4">
                            <Settings2 className="w-5 h-5 text-primary-400" />
                            <h3 className="font-semibold text-white">Configuration</h3>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Provider
                                </label>
                                <select
                                    value={provider}
                                    onChange={(e) => {
                                        setProvider(e.target.value)
                                        setModel(providers[e.target.value as keyof typeof providers][0])
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                                >
                                    <option value="openai">OpenAI</option>
                                    <option value="anthropic">Anthropic</option>
                                    <option value="google">Google AI</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Model
                                </label>
                                <select
                                    value={model}
                                    onChange={(e) => setModel(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                                >
                                    {providers[provider as keyof typeof providers].map((m) => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Code Example */}
                    <div className="glass-dark p-6 rounded-xl border border-white/10">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-white">Code Example</h3>
                            <button
                                onClick={copyCode}
                                className="text-primary-400 hover:text-primary-300 transition flex items-center gap-2"
                            >
                                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                {copied ? 'Copied!' : 'Copy'}
                            </button>
                        </div>

                        <pre className="text-xs text-gray-300 bg-black/30 p-4 rounded-lg overflow-x-auto">
                            {`fetch('/v1/ai/chat', {
  method: 'POST',
  headers: {
    'X-API-Key': 'your-key',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    message: '${message || 'Hello!'}',
    provider: '${provider}',
    model: '${model}'
  })
})`}
                        </pre>
                    </div>

                    {/* Stats */}
                    <div className="glass-dark p-6 rounded-xl border border-white/10">
                        <h3 className="font-semibold text-white mb-4">Session Stats</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-400">Messages</span>
                                <span className="text-white font-semibold">{messages.length}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Est. Tokens</span>
                                <span className="text-white font-semibold">
                                    {messages.reduce((acc, msg) => acc + Math.ceil(msg.content.length / 4), 0)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
