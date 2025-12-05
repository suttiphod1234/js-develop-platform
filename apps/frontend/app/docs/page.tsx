export default function DocsPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="max-w-4xl">
                    <h1 className="text-4xl font-bold text-white mb-4">Documentation</h1>
                    <p className="text-xl text-gray-400 mb-12">
                        Learn how to integrate JS-Develop API into your applications
                    </p>

                    {/* Quick Start */}
                    <section className="mb-12">
                        <h2 className="text-2xl font-bold text-white mb-4">Quick Start</h2>
                        <div className="glass-dark p-6 rounded-xl border border-white/10">
                            <h3 className="text-lg font-semibold text-white mb-3">1. Get your API Key</h3>
                            <p className="text-gray-300 mb-4">
                                Sign up and create an API key from your dashboard.
                            </p>

                            <h3 className="text-lg font-semibold text-white mb-3">2. Make your first request</h3>
                            <pre className="bg-black/30 p-4 rounded-lg overflow-x-auto text-sm">
                                {`const response = await fetch('https://api.js-develop.com/v1/ai/chat', {
  method: 'POST',
  headers: {
    'X-API-Key': 'your-api-key',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    message: 'Hello, AI!',
    provider: 'openai',
    model: 'gpt-4-turbo-preview'
  })
});

const data = await response.json();
console.log(data.message);`}
                            </pre>
                        </div>
                    </section>

                    {/* API Reference */}
                    <section className="mb-12">
                        <h2 className="text-2xl font-bold text-white mb-4">API Reference</h2>

                        <div className="space-y-6">
                            <div className="glass-dark p-6 rounded-xl border border-white/10">
                                <div className="flex items-center gap-3 mb-3">
                                    <span className="px-3 py-1 bg-green-500/10 text-green-400 rounded font-mono text-sm">POST</span>
                                    <code className="text-primary-400">/v1/ai/chat</code>
                                </div>
                                <p className="text-gray-300 mb-4">Send a chat message to AI</p>

                                <h4 className="text-white font-semibold mb-2">Parameters</h4>
                                <ul className="space-y-2 text-gray-300 text-sm">
                                    <li><code className="text-primary-400">message</code> (string, required) - The message to send</li>
                                    <li><code className="text-primary-400">provider</code> (string, optional) - AI provider (openai, anthropic, google)</li>
                                    <li><code className="text-primary-400">model</code> (string, optional) - Specific model to use</li>
                                    <li><code className="text-primary-400">conversationId</code> (string, optional) - Continue existing conversation</li>
                                </ul>
                            </div>

                            <div className="glass-dark p-6 rounded-xl border border-white/10">
                                <div className="flex items-center gap-3 mb-3">
                                    <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded font-mono text-sm">GET</span>
                                    <code className="text-primary-400">/v1/ai/models</code>
                                </div>
                                <p className="text-gray-300">Get available AI models</p>
                            </div>
                        </div>
                    </section>

                    {/* Supported Providers */}
                    <section>
                        <h2 className="text-2xl font-bold text-white mb-4">Supported Providers</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {['OpenAI', 'Anthropic', 'Google AI'].map((provider) => (
                                <div key={provider} className="glass-dark p-6 rounded-xl border border-white/10">
                                    <h3 className="text-lg font-semibold text-white mb-2">{provider}</h3>
                                    <p className="text-gray-400 text-sm">Multiple models available</p>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}
