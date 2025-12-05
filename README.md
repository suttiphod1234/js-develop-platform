# JS-Develop Platform

<div align="center">
  <h1>🤖 JS-Develop - AI Bot API Platform</h1>
  <p>Multi-provider AI integration platform for developers</p>
  
  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
  [![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.6+-blue.svg)](https://www.typescriptlang.org/)
</div>

## 🌟 Features

- **Multi-Provider Support**: OpenAI, Anthropic, Google AI, Cohere
- **Unified API**: Single API for all AI providers
- **Agent Framework**: Build complex AI agents with conversation history
- **Rate Limiting**: Built-in rate limiting and usage tracking
- **API Key Management**: Secure API key generation and validation
- **Real-time Monitoring**: Track usage, costs, and performance
- **Developer Friendly**: Comprehensive API documentation with Swagger
- **Scalable Architecture**: Monorepo with Docker support

## 🏗️ Architecture

```
js-develop/
├── apps/
│   ├── backend/          # Express API Server
│   └── frontend/         # Next.js Application
├── packages/
│   ├── shared/           # Shared types & utilities
│   ├── ai-providers/     # AI integration layer
│   └── database/         # Prisma schema & client
└── docker/               # Docker configurations
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL 16+
- Redis 7+

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-org/js-develop.git
cd js-develop
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Setup environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start services with Docker**
```bash
pnpm docker:up
```

5. **Run database migrations**
```bash
pnpm db:migrate
pnpm db:seed
```

6. **Start development servers**
```bash
pnpm dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Documentation: http://localhost:3001/api/docs

## 📚 Documentation

### API Endpoints

#### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user

#### Users
- `GET /api/v1/users/me` - Get current user profile

#### API Keys
- `GET /api/v1/api-keys` - List all API keys
- `POST /api/v1/api-keys` - Create new API key
- `DELETE /api/v1/api-keys/:id` - Delete API key

#### AI Chat
- `POST /api/v1/ai/chat` - Send message to AI
- `GET /api/v1/ai/models` - Get available models

#### Conversations
- `GET /api/v1/conversations` - List conversations
- `GET /api/v1/conversations/:id` - Get conversation details

### Example Usage

```typescript
const response = await fetch('http://localhost:3001/api/v1/ai/chat', {
  method: 'POST',
  headers: {
    'X-API-Key': 'your-api-key',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    message: 'Hello, AI!',
    provider: 'openai',
    model: 'gpt-4'
  })
});

const data = await response.json();
console.log(data.response);
```

## 🛠️ Development

### Available Scripts

```bash
# Development
pnpm dev              # Start all services in dev mode
pnpm build            # Build all packages
pnpm test             # Run tests

# Database
pnpm db:migrate       # Run migrations
pnpm db:seed          # Seed database
pnpm db:studio        # Open Prisma Studio

# Docker
pnpm docker:up        # Start Docker services
pnpm docker:down      # Stop Docker services
pnpm docker:logs      # View logs
```

### Tech Stack

**Backend:**
- Express.js + TypeScript
- Prisma ORM + PostgreSQL
- Redis for caching
- Bull for job queues
- Winston for logging
- Swagger for API docs

**Frontend:**
- Next.js 14 (App Router)
- React + TypeScript
- Tailwind CSS
- React Query
- Framer Motion
- Zustand

**AI Integration:**
- OpenAI SDK
- Anthropic SDK
- Google AI SDK
- LangChain.js

## 🔒 Security

- JWT-based authentication
- API key validation
- Rate limiting per user/key
- CORS protection
- Helmet security headers
- Input validation with Joi

## 📊 Database Schema

- **Users**: User accounts and profiles
- **ApiKeys**: API key management
- **Conversations**: Chat history
- **Messages**: Individual messages
- **Usage**: Usage tracking and billing
- **Webhooks**: Webhook configurations

## 🌐 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For support, email support@js-develop.com or join our Discord community.

---

<div align="center">
  Made with ❤️ by the JS-Develop Team
</div>


## 🚀 CI/CD Pipeline Testing

This commit tests the automated CI/CD pipeline:
- ✅ Test & Lint workflow
- ✅ Automated testing (54 tests)
- ✅ Coverage reporting
- ✅ Build verification

**Date**: 2025-12-05 20:35:21

