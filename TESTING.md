# JS-Develop Platform - Testing Guide

## Prerequisites

Before testing, ensure you have:
- Node.js 20+ installed
- PNPM installed (`npm install -g pnpm`)
- Docker Desktop running
- PostgreSQL and Redis (via Docker)

## Quick Start Testing

### 1. Install Dependencies

```bash
# Install all dependencies
pnpm install
```

### 2. Setup Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env and add your API keys:
# - DATABASE_URL
# - OPENAI_API_KEY (required for AI features)
# - ANTHROPIC_API_KEY (optional)
# - GOOGLE_AI_API_KEY (optional)
# - PINECONE_API_KEY (optional, for RAG)
# - JWT_SECRET (generate random string)
```

### 3. Start Services

```bash
# Start PostgreSQL and Redis
pnpm docker:up

# Wait for services to be ready (check with docker ps)

# Run database migrations
pnpm db:migrate

# Seed database with demo data
pnpm db:seed
```

### 4. Start Development Servers

```bash
# Start both backend and frontend
pnpm dev

# Or start separately:
# Backend: pnpm dev:backend (http://localhost:3001)
# Frontend: pnpm dev:frontend (http://localhost:3000)
```

## Testing Checklist

### ✅ Backend API Testing

#### 1. Health Check
```bash
curl http://localhost:3001/health
# Expected: {"status":"ok","timestamp":"..."}
```

#### 2. API Documentation
- Open: http://localhost:3001/api/docs
- Should see Swagger UI with all endpoints

#### 3. Authentication
```bash
# Register
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'

# Login
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
# Save the token from response
```

#### 4. API Keys
```bash
# Create API Key (use JWT token from login)
curl -X POST http://localhost:3001/api/v1/api-keys \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Key"
  }'
# Save the API key from response
```

#### 5. AI Chat
```bash
# Send chat message (use API key)
curl -X POST http://localhost:3001/api/v1/ai/chat \
  -H "X-API-Key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Hello, how are you?",
    "provider": "openai",
    "model": "gpt-3.5-turbo"
  }'
```

### ✅ Frontend Testing

#### 1. Landing Page
- Open: http://localhost:3000
- Check: Hero section, features, providers showcase
- Verify: Animations work, responsive design

#### 2. Login
- Navigate to: http://localhost:3000/login
- Try demo credentials: demo@js-develop.com / password123
- Should redirect to dashboard

#### 3. Dashboard
- URL: http://localhost:3000/dashboard
- Check: Stats cards, recent activity, quick actions
- Verify: All numbers display correctly

#### 4. API Playground
- Navigate to: http://localhost:3000/playground
- Select provider and model
- Send a test message
- Verify: Response appears, code example updates

#### 5. API Keys Page
- Navigate to: http://localhost:3000/dashboard/api-keys
- Check: List of API keys
- Test: Show/hide key, copy functionality

#### 6. Conversations
- Navigate to: http://localhost:3000/dashboard/conversations
- Check: List of conversations
- Verify: Can click to view details

#### 7. Usage & Billing
- Navigate to: http://localhost:3000/dashboard/usage
- Check: Charts, provider breakdown, billing info
- Verify: Data displays correctly

#### 8. Documentation
- Navigate to: http://localhost:3000/docs
- Check: Quick start guide, API reference
- Verify: Code examples are readable

### ✅ Advanced Features Testing

#### 1. RAG System
```bash
# Add document
curl -X POST http://localhost:3001/api/v1/rag/documents \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "The JS-Develop platform supports OpenAI, Anthropic, and Google AI providers.",
    "metadata": {
      "source": "documentation",
      "title": "Supported Providers"
    }
  }'

# Search knowledge base
curl -X POST http://localhost:3001/api/v1/rag/search \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What AI providers are supported?",
    "topK": 3
  }'

# Generate with RAG
curl -X POST http://localhost:3001/api/v1/rag/generate \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What AI providers are supported?",
    "provider": "openai"
  }'
```

#### 2. Webhooks
```bash
# Create webhook
curl -X POST http://localhost:3001/api/v1/webhooks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://webhook.site/your-unique-url",
    "events": ["message.sent", "message.received"]
  }'

# List webhooks
curl http://localhost:3001/api/v1/webhooks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### 3. Analytics
```bash
# Get user analytics
curl "http://localhost:3001/api/v1/analytics/user?days=30" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get platform stats
curl http://localhost:3001/api/v1/analytics/platform \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Common Issues & Solutions

### Issue: "Cannot find module"
**Solution**: Run `pnpm install` in the root directory

### Issue: "Database connection failed"
**Solution**: 
1. Check Docker is running: `docker ps`
2. Check DATABASE_URL in .env
3. Restart Docker: `pnpm docker:down && pnpm docker:up`

### Issue: "Port already in use"
**Solution**:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Kill process on port 3001
lsof -ti:3001 | xargs kill -9
```

### Issue: "AI API returns error"
**Solution**:
1. Check API keys in .env
2. Verify API key is valid
3. Check API provider status

### Issue: "Prisma migration failed"
**Solution**:
```bash
# Reset database
pnpm db:reset

# Run migrations again
pnpm db:migrate

# Seed data
pnpm db:seed
```

## Performance Testing

### Load Testing (Optional)
```bash
# Install Apache Bench
brew install apache-bench  # macOS

# Test API endpoint
ab -n 100 -c 10 http://localhost:3001/health

# Expected: Should handle 100 requests with 10 concurrent
```

## Security Testing

### 1. Test Authentication
- Try accessing protected routes without token
- Expected: 401 Unauthorized

### 2. Test Rate Limiting
- Send multiple requests quickly
- Expected: 429 Too Many Requests after limit

### 3. Test Input Validation
- Send invalid data
- Expected: 400 Bad Request with validation errors

## Browser Testing

Test on multiple browsers:
- ✅ Chrome/Edge (Chromium)
- ✅ Firefox
- ✅ Safari

Test responsive design:
- ✅ Desktop (1920x1080)
- ✅ Tablet (768x1024)
- ✅ Mobile (375x667)

## Next Steps After Testing

1. **Fix any issues found**
2. **Add unit tests** (Phase 6)
3. **Setup CI/CD** (Phase 6)
4. **Deploy to production** (Phase 6)
5. **Monitor and optimize**

## Test Results Template

```markdown
## Test Results - [Date]

### Backend API
- [ ] Health check
- [ ] Authentication
- [ ] API Keys
- [ ] AI Chat
- [ ] RAG System
- [ ] Webhooks
- [ ] Analytics

### Frontend
- [ ] Landing page
- [ ] Login/Register
- [ ] Dashboard
- [ ] API Playground
- [ ] API Keys page
- [ ] Conversations
- [ ] Usage & Billing
- [ ] Documentation

### Issues Found
1. [Issue description]
2. [Issue description]

### Performance
- Backend response time: [X]ms
- Frontend load time: [X]s
- Database queries: [X]ms

### Notes
[Any additional observations]
```

## Automated Testing (Future)

```bash
# Run unit tests
pnpm test

# Run integration tests
pnpm test:integration

# Run E2E tests
pnpm test:e2e

# Coverage report
pnpm test:coverage
```
