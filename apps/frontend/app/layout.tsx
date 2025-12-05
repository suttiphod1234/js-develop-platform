import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'JS-Develop - AI Bot API Platform',
    description: 'Multi-provider AI integration platform for developers. Support for OpenAI, Anthropic, Google AI, and more.',
    keywords: ['AI', 'API', 'Bot', 'OpenAI', 'Anthropic', 'Google AI', 'Developer Platform'],
    authors: [{ name: 'JS-Develop Team' }],
    openGraph: {
        title: 'JS-Develop - AI Bot API Platform',
        description: 'Multi-provider AI integration platform for developers',
        type: 'website',
    },
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={inter.className}>
                <Providers>{children}</Providers>
            </body>
        </html>
    )
}
