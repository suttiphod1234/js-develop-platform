# Deployment Guide

This guide covers deploying the JS-Develop Platform to production.

## Prerequisites

- Node.js 20+
- PostgreSQL 16+
- Redis 7+
- Domain name with SSL certificate
- Cloud provider account (AWS, GCP, Azure, or DigitalOcean)

## Environment Variables

Create a `.env.production` file with the following variables:

```bash
# Database
DATABASE_URL="postgresql://user:password@host:5432/js_develop?schema=public"

# Redis
REDIS_URL="redis://host:6379"

# JWT
JWT_SECRET="your-production-secret-key"
JWT_EXPIRES_IN="7d"

# API Configuration
API_PORT=3001
API_URL="https://api.js-develop.com"
FRONTEND_URL="https://www.js-develop.com"

# AI Providers
OPENAI_API_KEY="sk-..."
ANTHROPIC_API_KEY="sk-ant-..."
GOOGLE_AI_API_KEY="..."
COHERE_API_KEY="..."

# Email
SMTP_HOST="smtp.sendgrid.net"
SMTP_PORT="587"
SMTP_USER="apikey"
SMTP_PASS="your-sendgrid-api-key"
EMAIL_FROM="noreply@js-develop.com"

# Stripe (Optional)
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```

## Docker Deployment

### 1. Build Images

```bash
# Build backend
docker build -f docker/backend.Dockerfile -t js-develop-backend:latest .

# Build frontend
docker build -f docker/frontend.Dockerfile -t js-develop-frontend:latest .
```

### 2. Push to Registry

```bash
# Tag images
docker tag js-develop-backend:latest your-registry/js-develop-backend:latest
docker tag js-develop-frontend:latest your-registry/js-develop-frontend:latest

# Push to registry
docker push your-registry/js-develop-backend:latest
docker push your-registry/js-develop-frontend:latest
```

### 3. Deploy with Docker Compose

```bash
# Production docker-compose.yml
version: '3.8'

services:
  backend:
    image: your-registry/js-develop-backend:latest
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
    ports:
      - "3001:3001"
    restart: unless-stopped

  frontend:
    image: your-registry/js-develop-frontend:latest
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_API_URL=${API_URL}
    ports:
      - "3000:3000"
    restart: unless-stopped
```

## Cloud Platform Deployment

### AWS (Elastic Beanstalk)

1. Install EB CLI:
```bash
pip install awsebcli
```

2. Initialize EB:
```bash
eb init -p docker js-develop
```

3. Create environment:
```bash
eb create production
```

4. Deploy:
```bash
eb deploy
```

### Google Cloud Platform (Cloud Run)

1. Build and push:
```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/js-develop-backend
gcloud builds submit --tag gcr.io/PROJECT_ID/js-develop-frontend
```

2. Deploy:
```bash
gcloud run deploy backend --image gcr.io/PROJECT_ID/js-develop-backend
gcloud run deploy frontend --image gcr.io/PROJECT_ID/js-develop-frontend
```

### DigitalOcean (App Platform)

1. Create `app.yaml`:
```yaml
name: js-develop
services:
  - name: backend
    dockerfile_path: docker/backend.Dockerfile
    http_port: 3001
    
  - name: frontend
    dockerfile_path: docker/frontend.Dockerfile
    http_port: 3000

databases:
  - name: postgres
    engine: PG
    version: "16"
    
  - name: redis
    engine: REDIS
    version: "7"
```

2. Deploy:
```bash
doctl apps create --spec app.yaml
```

## Database Migration

Run migrations in production:

```bash
# SSH into production server
ssh user@your-server

# Navigate to project
cd /path/to/js-develop

# Run migrations
pnpm db:migrate:prod
```

## SSL Configuration

### Using Let's Encrypt (Certbot)

```bash
# Install certbot
sudo apt-get install certbot

# Generate certificate
sudo certbot certonly --standalone -d api.js-develop.com -d www.js-develop.com

# Auto-renewal
sudo certbot renew --dry-run
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name www.js-develop.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name www.js-develop.com;

    ssl_certificate /etc/letsencrypt/live/www.js-develop.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/www.js-develop.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 443 ssl http2;
    server_name api.js-develop.com;

    ssl_certificate /etc/letsencrypt/live/api.js-develop.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.js-develop.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Monitoring

### PM2 (Process Manager)

```bash
# Install PM2
npm install -g pm2

# Start services
pm2 start ecosystem.config.js

# Monitor
pm2 monit

# Logs
pm2 logs
```

### ecosystem.config.js

```javascript
module.exports = {
  apps: [
    {
      name: 'backend',
      script: 'apps/backend/dist/server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production'
      }
    },
    {
      name: 'frontend',
      script: 'node_modules/next/dist/bin/next',
      args: 'start',
      cwd: 'apps/frontend',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
}
```

## Health Checks

Set up health check endpoints:

- Backend: `https://api.js-develop.com/health`
- Frontend: `https://www.js-develop.com/api/health`

## Backup Strategy

### Database Backups

```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump $DATABASE_URL > backups/db_$DATE.sql
```

### Automated Backups

Use cloud provider's backup services:
- AWS RDS Automated Backups
- GCP Cloud SQL Backups
- DigitalOcean Managed Database Backups

## Scaling

### Horizontal Scaling

- Use load balancer (AWS ELB, GCP Load Balancer)
- Deploy multiple instances
- Use Redis for session management
- Implement database read replicas

### Vertical Scaling

- Increase server resources (CPU, RAM)
- Optimize database queries
- Enable database connection pooling
- Use CDN for static assets

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Check DATABASE_URL format
   - Verify network connectivity
   - Check firewall rules

2. **Redis Connection Issues**
   - Verify REDIS_URL
   - Check Redis service status
   - Review connection limits

3. **High Memory Usage**
   - Enable connection pooling
   - Optimize queries
   - Implement caching

## Support

For deployment support, contact: devops@js-develop.com
