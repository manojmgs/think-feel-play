# Hostinger VPS Deployment Guide

This guide covers deploying PequeMente (Frontend + Backend + MariaDB) to a Hostinger VPS.

## Prerequisites

1. **Hostinger VPS** with at least:
   - 2GB RAM
   - 1 vCPU
   - 20GB SSD
   - Ubuntu 22.04 LTS

2. **Domain** pointed to your VPS IP

3. **Firebase Project** with:
   - Service account JSON file
   - Authentication enabled

## Step 1: Initial VPS Setup

```bash
# SSH into your VPS
ssh root@your-vps-ip

# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
apt install docker-compose-plugin -y

# Verify installation
docker --version
docker compose version

# Create app user (optional but recommended)
adduser pequemente
usermod -aG docker pequemente
su - pequemente
```

## Step 2: Clone Repository

```bash
cd /home/pequemente
git clone https://github.com/your-repo/pequemente.git
cd pequemente
```

## Step 3: Configure Environment

```bash
# Create production environment file
cp .env.example .env.production

# Edit with production values
nano .env.production
```

**Required environment variables:**

```env
# Database
DB_ROOT_PASSWORD=<strong-root-password>
DB_NAME=pequemente
DB_USER=pequemente_prod
DB_PASSWORD=<strong-db-password>

# Firebase
FIREBASE_PROJECT_ID=think-feel-play

# API
NODE_ENV=production
PORT=3001
CORS_ORIGINS=https://yourdomain.com

# Never enable in production!
ALLOW_DEV_BYPASS=false
```

## Step 4: Add Firebase Service Account

```bash
# Create config directory
mkdir -p backend/config

# Copy your Firebase service account JSON
# (Upload via SCP or paste content)
nano backend/config/firebase-service-account.json
```

Get service account from:
1. Firebase Console → Project Settings → Service Accounts
2. Generate New Private Key
3. Download JSON file

## Step 5: Create Production Docker Compose

```bash
nano docker-compose.prod.yml
```

```yaml
version: '3.8'

services:
  mariadb:
    image: mariadb:10.11
    container_name: pequemente-db
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
      MYSQL_USER: ${DB_USER}
      MYSQL_PASSWORD: ${DB_PASSWORD}
    volumes:
      - mariadb_data:/var/lib/mysql
      - ./backend/sql/init:/docker-entrypoint-initdb.d:ro
    healthcheck:
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - pequemente-network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: pequemente-api
    restart: always
    environment:
      NODE_ENV: production
      PORT: 3001
      DB_HOST: mariadb
      DB_PORT: 3306
      DB_NAME: ${DB_NAME}
      DB_USER: ${DB_USER}
      DB_PASSWORD: ${DB_PASSWORD}
      FIREBASE_PROJECT_ID: ${FIREBASE_PROJECT_ID}
      GOOGLE_APPLICATION_CREDENTIALS: /app/config/firebase-service-account.json
      CORS_ORIGINS: ${CORS_ORIGINS}
    volumes:
      - ./backend/config:/app/config:ro
    depends_on:
      mariadb:
        condition: service_healthy
    networks:
      - pequemente-network

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    container_name: pequemente-web
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
      - ./certbot/conf:/etc/letsencrypt:ro
      - ./certbot/www:/var/www/certbot:ro
    depends_on:
      - backend
    networks:
      - pequemente-network

  certbot:
    image: certbot/certbot
    container_name: pequemente-certbot
    volumes:
      - ./certbot/conf:/etc/letsencrypt
      - ./certbot/www:/var/www/certbot
    entrypoint: "/bin/sh -c 'trap exit TERM; while :; do certbot renew; sleep 12h & wait $${!}; done;'"

volumes:
  mariadb_data:

networks:
  pequemente-network:
    driver: bridge
```

## Step 6: Create Frontend Dockerfile

```bash
nano Dockerfile.frontend
```

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80 443
CMD ["nginx", "-g", "daemon off;"]
```

## Step 7: Create Nginx Config

```bash
nano nginx.conf
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    root /usr/share/nginx/html;
    index index.html;
    
    # API proxy
    location /api/ {
        proxy_pass http://backend:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # Health check
    location /health {
        proxy_pass http://backend:3001;
    }
    
    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Cache static assets
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
}
```

## Step 8: Initial SSL Setup

```bash
# Create certbot directories
mkdir -p certbot/conf certbot/www

# Start without SSL first (for certbot verification)
# Temporarily modify nginx.conf to only listen on port 80

# Start services
docker compose -f docker-compose.prod.yml up -d mariadb backend

# Wait for mariadb to be healthy
docker compose -f docker-compose.prod.yml logs mariadb

# Get SSL certificate
docker compose -f docker-compose.prod.yml run --rm certbot certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  -d yourdomain.com \
  -d www.yourdomain.com \
  --email your@email.com \
  --agree-tos

# Now start all services
docker compose -f docker-compose.prod.yml up -d
```

## Step 9: Verify Deployment

```bash
# Check all containers are running
docker compose -f docker-compose.prod.yml ps

# Check logs
docker compose -f docker-compose.prod.yml logs -f

# Test API health
curl https://yourdomain.com/health

# Test frontend
curl https://yourdomain.com
```

## Maintenance Commands

```bash
# View logs
docker compose -f docker-compose.prod.yml logs -f backend
docker compose -f docker-compose.prod.yml logs -f frontend

# Restart services
docker compose -f docker-compose.prod.yml restart

# Update deployment
git pull
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d

# Database backup
docker exec pequemente-db mysqldump -u root -p<password> pequemente > backup_$(date +%Y%m%d).sql

# Database restore
docker exec -i pequemente-db mysql -u root -p<password> pequemente < backup.sql

# Enter database container
docker exec -it pequemente-db mysql -u pequemente_prod -p pequemente

# Check disk usage
docker system df
docker system prune -a  # Clean up unused images
```

## Automated Backups (Optional)

Create a cron job for daily backups:

```bash
crontab -e
```

Add:
```
0 2 * * * docker exec pequemente-db mysqldump -u root -p'<password>' pequemente | gzip > /home/pequemente/backups/db_$(date +\%Y\%m\%d).sql.gz
```

## Monitoring

For production monitoring, consider:

1. **Uptime monitoring**: UptimeRobot, Pingdom
2. **Log aggregation**: Loki, Papertrail
3. **Metrics**: Prometheus + Grafana
4. **Error tracking**: Sentry

## Troubleshooting

### Database connection refused
```bash
# Check if mariadb is healthy
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs mariadb
```

### SSL certificate issues
```bash
# Renew certificate manually
docker compose -f docker-compose.prod.yml run --rm certbot renew

# Check certificate status
docker compose -f docker-compose.prod.yml run --rm certbot certificates
```

### API not responding
```bash
# Check backend logs
docker compose -f docker-compose.prod.yml logs backend

# Restart backend
docker compose -f docker-compose.prod.yml restart backend
```

## Security Checklist

- [ ] Strong database passwords
- [ ] Firebase service account secured
- [ ] HTTPS enabled
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] Environment variables not in git
- [ ] Regular backups scheduled
- [ ] Firewall configured (UFW)
- [ ] SSH key authentication only
- [ ] Fail2ban installed
