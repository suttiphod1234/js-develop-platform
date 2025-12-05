# CI/CD Setup Guide

## 🔐 Required GitHub Secrets

### Backend Deployment Secrets

```bash
# SSH Deployment
DEPLOY_KEY=<your-ssh-private-key>
SERVER_HOST=<your-server-ip-or-domain>
SERVER_USER=<ssh-username>

# Database
DATABASE_URL=postgresql://user:password@host:5432/database

# Backend Configuration
JWT_SECRET=<your-jwt-secret-key>
BACKEND_URL=https://api.yourdomain.com
```

### Frontend Deployment Secrets

```bash
# Vercel
VERCEL_TOKEN=<your-vercel-token>
VERCEL_ORG_ID=<your-vercel-org-id>
VERCEL_PROJECT_ID=<your-vercel-project-id>

# Frontend Configuration
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
FRONTEND_URL=https://yourdomain.com
```

### Optional Secrets

```bash
# Codecov (for coverage tracking)
CODECOV_TOKEN=<your-codecov-token>

# Slack (for notifications)
SLACK_WEBHOOK=<your-slack-webhook-url>
```

---

## 📝 How to Add Secrets to GitHub

1. Go to your repository on GitHub
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add each secret with the name and value from above

---

## 🚀 Workflow Triggers

### Test Workflow (`.github/workflows/test.yml`)

**Runs on**:
- Every push to any branch
- Every pull request to `main` or `develop`

**Jobs**:
1. **Lint & Type Check** - ESLint and TypeScript validation
2. **Backend Tests** - Jest tests with PostgreSQL
3. **Frontend Tests** - Next.js component tests
4. **Build** - Verify builds succeed

### Deploy Workflow (`.github/workflows/deploy.yml`)

**Runs on**:
- Push to `main` branch → Deploy to **Production**
- Push to `develop` branch → Deploy to **Staging**

**Jobs**:
1. **Deploy Backend** - Build, migrate DB, deploy via SSH
2. **Deploy Frontend** - Build and deploy to Vercel
3. **Notify** - Send Slack notification

---

## 🔧 Local Testing

### Test the workflows locally with `act`

```bash
# Install act
brew install act  # macOS
# or
curl https://raw.githubusercontent.com/nektos/act/master/install.sh | sudo bash

# Run test workflow
act push

# Run specific job
act -j lint
act -j test-backend
act -j build
```

---

## 📊 Coverage Tracking

### Setup Codecov

1. Go to [codecov.io](https://codecov.io)
2. Sign in with GitHub
3. Add your repository
4. Copy the upload token
5. Add `CODECOV_TOKEN` to GitHub secrets

### View Coverage

- Coverage reports are uploaded automatically
- View at: `https://codecov.io/gh/YOUR_USERNAME/YOUR_REPO`
- Badge: `[![codecov](https://codecov.io/gh/YOUR_USERNAME/YOUR_REPO/branch/main/graph/badge.svg)](https://codecov.io/gh/YOUR_USERNAME/YOUR_REPO)`

---

## 🔄 Deployment Process

### Staging Deployment (develop branch)

```bash
git checkout develop
git add .
git commit -m "feat: new feature"
git push origin develop
```

This will:
1. Run all tests
2. Build applications
3. Deploy to staging environment
4. Run health checks

### Production Deployment (main branch)

```bash
git checkout main
git merge develop
git push origin main
```

This will:
1. Run all tests
2. Build applications
3. Deploy backend to production server
4. Deploy frontend to Vercel
5. Run health checks
6. Send notifications

---

## 🏥 Health Checks

### Backend Health Endpoint

Create `/health` endpoint in your backend:

```typescript
// apps/backend/src/routes/health.routes.ts
import { Router } from 'express';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
  });
});

export default router;
```

---

## 🐛 Troubleshooting

### Tests Failing

```bash
# Run tests locally
pnpm test

# Run with coverage
pnpm test:coverage

# Check specific test
pnpm --filter backend test auth.service.test.ts
```

### Build Failing

```bash
# Clean and rebuild
pnpm clean
pnpm install
pnpm build
```

### Deployment Failing

1. Check GitHub Actions logs
2. Verify all secrets are set correctly
3. Test SSH connection manually:
   ```bash
   ssh -i ~/.ssh/deploy_key user@server
   ```
4. Check server logs:
   ```bash
   pm2 logs backend
   ```

---

## 📈 Monitoring

### Recommended Tools

1. **Error Tracking**: [Sentry](https://sentry.io)
2. **Uptime Monitoring**: [UptimeRobot](https://uptimerobot.com)
3. **Performance**: [New Relic](https://newrelic.com)
4. **Logs**: [Logtail](https://logtail.com)

---

## ✅ Checklist

Before pushing to production:

- [ ] All tests passing locally
- [ ] All secrets configured in GitHub
- [ ] Health endpoint working
- [ ] Database migrations tested
- [ ] Staging deployment successful
- [ ] Rollback plan ready
- [ ] Monitoring tools configured
- [ ] Team notified

---

## 🎯 Next Steps

1. **Setup Environments**
   - Create staging and production environments in GitHub
   - Configure environment-specific secrets

2. **Add Status Badges**
   - Add workflow status badges to README
   - Add coverage badge from Codecov

3. **Configure Notifications**
   - Setup Slack webhook
   - Configure email notifications

4. **Monitoring**
   - Setup Sentry for error tracking
   - Configure uptime monitoring
   - Setup log aggregation

---

*Happy Deploying! 🚀*
