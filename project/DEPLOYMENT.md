# ShopyFlow - Deployment Guide

## 📋 Table of Contents
1. [Server Requirements](#server-requirements)
2. [Docker Deployment](#docker-deployment)
3. [Manual Deployment](#manual-deployment)
4. [Production Configuration](#production-configuration)
5. [Monitoring & Maintenance](#monitoring--maintenance)

---

## 🖥️ Server Requirements

### Minimum Requirements
- **OS**: Ubuntu 20.04 LTS or higher
- **CPU**: 2 cores
- **RAM**: 4GB
- **Storage**: 20GB SSD
- **PHP**: 8.2 or higher
- **Node.js**: 18.x or higher
- **MySQL**: 8.0 or higher
- **Redis**: 6.x or higher

### Required PHP Extensions
```bash
php8.2-cli
php8.2-fpm
php8.2-mysql
php8.2-redis
php8.2-mbstring
php8.2-xml
php8.2-curl
php8.2-zip
php8.2-gd
php8.2-bcmath
```

---

## 🐳 Docker Deployment (Recommended)

### 1. Prerequisites

```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 2. Clone Repository

```bash
git clone https://github.com/yourusername/shopyflow.git
cd shopyflow/project
```

### 3. Configure Environment

```bash
# Backend environment
cp backend/.env.example backend/.env

# Update backend/.env with production values:
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com

DB_HOST=mysql
DB_DATABASE=shopyflow
DB_USERNAME=shopyflow
DB_PASSWORD=your_secure_password

REDIS_HOST=redis

STRIPE_KEY=your_stripe_key
STRIPE_SECRET=your_stripe_secret
STRIPE_WEBHOOK_SECRET=your_webhook_secret

HUBSPOT_ACCESS_TOKEN=your_hubspot_token

MAIL_MAILER=smtp
MAIL_HOST=smtp.sendgrid.net
MAIL_PORT=587
MAIL_USERNAME=apikey
MAIL_PASSWORD=your_sendgrid_api_key
MAIL_FROM_ADDRESS=noreply@yourdomain.com

# Frontend environment
cp frontend/.env.example frontend/.env

# Update frontend/.env:
REACT_APP_API_URL=https://yourdomain.com/api
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

### 4. Update Docker Compose for Production

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: shopyflow-mysql
    restart: always
    environment:
      MYSQL_DATABASE: ${DB_DATABASE}
      MYSQL_USER: ${DB_USERNAME}
      MYSQL_PASSWORD: ${DB_PASSWORD}
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql
    networks:
      - shopyflow

  redis:
    image: redis:7-alpine
    container_name: shopyflow-redis
    restart: always
    networks:
      - shopyflow

  backend:
    build: ./backend
    container_name: shopyflow-backend
    restart: always
    volumes:
      - ./backend:/var/www
    depends_on:
      - mysql
      - redis
    networks:
      - shopyflow

  queue:
    build: ./backend
    container_name: shopyflow-queue
    restart: always
    volumes:
      - ./backend:/var/www
    depends_on:
      - mysql
      - redis
    networks:
      - shopyflow
    command: php artisan queue:work --sleep=3 --tries=3

  frontend:
    build: 
      context: ./frontend
      args:
        REACT_APP_API_URL: ${REACT_APP_API_URL}
        REACT_APP_STRIPE_PUBLISHABLE_KEY: ${REACT_APP_STRIPE_PUBLISHABLE_KEY}
    container_name: shopyflow-frontend
    restart: always
    networks:
      - shopyflow

  nginx:
    image: nginx:alpine
    container_name: shopyflow-nginx
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - backend
      - frontend
    networks:
      - shopyflow

networks:
  shopyflow:
    driver: bridge

volumes:
  mysql_data:
```

### 5. Build and Start

```bash
# Build images
docker-compose -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Run migrations
docker-compose exec backend php artisan migrate --force

# Generate application key
docker-compose exec backend php artisan key:generate

# Optimize
docker-compose exec backend php artisan config:cache
docker-compose exec backend php artisan route:cache
docker-compose exec backend php artisan view:cache

# Seed database (optional)
docker-compose exec backend php artisan db:seed
```

### 6. Setup SSL with Let's Encrypt

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Generate certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal (already setup with certbot)
sudo certbot renew --dry-run
```

---

## 🔧 Manual Deployment

### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install PHP 8.2
sudo add-apt-repository ppa:ondrej/php
sudo apt update
sudo apt install php8.2 php8.2-fpm php8.2-mysql php8.2-redis php8.2-mbstring php8.2-xml php8.2-curl php8.2-zip php8.2-gd php8.2-bcmath -y

# Install MySQL
sudo apt install mysql-server -y
sudo mysql_secure_installation

# Install Redis
sudo apt install redis-server -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs -y

# Install Composer
curl -sS https://getcomposer.org/installer | php
sudo mv composer.phar /usr/local/bin/composer

# Install Nginx
sudo apt install nginx -y
```

### 2. Deploy Backend

```bash
# Create directory
sudo mkdir -p /var/www/shopyflow
cd /var/www/shopyflow

# Clone repository
git clone https://github.com/yourusername/shopyflow.git .

# Install dependencies
cd backend
composer install --no-dev --optimize-autoloader

# Configure environment
cp .env.example .env
php artisan key:generate

# Set permissions
sudo chown -R www-data:www-data /var/www/shopyflow
sudo chmod -R 755 /var/www/shopyflow
sudo chmod -R 775 /var/www/shopyflow/backend/storage
sudo chmod -R 775 /var/www/shopyflow/backend/bootstrap/cache

# Run migrations
php artisan migrate --force

# Cache configuration
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

### 3. Deploy Frontend

```bash
cd /var/www/shopyflow/frontend

# Install dependencies
npm install

# Build for production
npm run build

# Serve static files with Nginx
```

### 4. Configure Nginx

Create `/etc/nginx/sites-available/shopyflow`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    root /var/www/shopyflow/frontend/build;
    
    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    
    # Frontend
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Backend API
    location /api {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/shopyflow /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 5. Setup Queue Workers

Install Supervisor:
```bash
sudo apt install supervisor -y
```

Copy supervisor config:
```bash
sudo cp supervisor-shopyflow.conf /etc/supervisor/conf.d/

# Update supervisor
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start shopyflow-worker:*
sudo supervisorctl start shopyflow-schedule
```

### 6. Setup Cron Jobs

```bash
# Edit crontab
crontab -e

# Add Laravel scheduler
* * * * * cd /var/www/shopyflow/backend && php artisan schedule:run >> /dev/null 2>&1
```

---

## ⚙️ Production Configuration

### Database Optimization

```sql
-- my.cnf optimization
[mysqld]
max_connections = 200
innodb_buffer_pool_size = 2G
innodb_log_file_size = 512M
innodb_flush_log_at_trx_commit = 2
innodb_flush_method = O_DIRECT
query_cache_type = 1
query_cache_size = 64M
```

### Redis Configuration

```bash
# /etc/redis/redis.conf
maxmemory 512mb
maxmemory-policy allkeys-lru
```

### PHP-FPM Optimization

```ini
; /etc/php/8.2/fpm/pool.d/www.conf
pm = dynamic
pm.max_children = 50
pm.start_servers = 10
pm.min_spare_servers = 5
pm.max_spare_servers = 20
pm.max_requests = 500
```

### Laravel Optimization

```bash
# Production optimizations
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan event:cache

# OPcache (php.ini)
opcache.enable=1
opcache.memory_consumption=128
opcache.max_accelerated_files=10000
opcache.revalidate_freq=2
```

---

## 📊 Monitoring & Maintenance

### Application Monitoring

```bash
# Check queue status
php artisan queue:work --once

# Monitor logs
tail -f storage/logs/laravel.log

# Check failed jobs
php artisan queue:failed

# Retry failed jobs
php artisan queue:retry all
```

### Server Monitoring

```bash
# Install monitoring tools
sudo apt install htop iotop nethogs -y

# Check disk space
df -h

# Check memory usage
free -m

# Check running processes
ps aux | grep php

# Check Nginx status
sudo systemctl status nginx

# Check MySQL status
sudo systemctl status mysql
```

### Backup Strategy

```bash
# Database backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u shopyflow -p shopyflow > /backups/shopyflow_$DATE.sql
gzip /backups/shopyflow_$DATE.sql

# Keep only last 7 days
find /backups -name "shopyflow_*.sql.gz" -mtime +7 -delete

# Add to crontab (daily at 2 AM)
0 2 * * * /path/to/backup-script.sh
```

### Update Procedure

```bash
# Pull latest code
git pull origin main

# Backend updates
cd backend
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Frontend updates
cd ../frontend
npm install
npm run build

# Restart services
sudo supervisorctl restart shopyflow-worker:*
sudo systemctl restart php8.2-fpm
sudo systemctl reload nginx
```

---

## 🔒 Security Checklist

- [ ] Enable HTTPS with valid SSL certificate
- [ ] Set `APP_DEBUG=false` in production
- [ ] Use strong database passwords
- [ ] Configure firewall (UFW):
  ```bash
  sudo ufw allow 80/tcp
  sudo ufw allow 443/tcp
  sudo ufw allow 22/tcp
  sudo ufw enable
  ```
- [ ] Disable directory listing in Nginx
- [ ] Set proper file permissions (755 directories, 644 files)
- [ ] Enable CSRF protection (Laravel default)
- [ ] Use environment variables for secrets
- [ ] Enable rate limiting on API endpoints
- [ ] Configure fail2ban for SSH protection
- [ ] Regular security updates: `sudo apt update && sudo apt upgrade`

---

## 🎯 Performance Checklist

- [ ] Enable OPcache for PHP
- [ ] Configure Redis for caching and sessions
- [ ] Use CDN for static assets
- [ ] Enable Gzip compression in Nginx
- [ ] Optimize images (use WebP format)
- [ ] Implement database indexing
- [ ] Use queue workers for async tasks
- [ ] Enable browser caching
- [ ] Minify CSS and JavaScript
- [ ] Use lazy loading for images

---

## 📝 Troubleshooting

### Issue: 500 Internal Server Error

```bash
# Check Laravel logs
tail -f backend/storage/logs/laravel.log

# Check Nginx error logs
sudo tail -f /var/log/nginx/error.log

# Check permissions
ls -la backend/storage
```

### Issue: Queue Not Processing

```bash
# Check supervisor status
sudo supervisorctl status shopyflow-worker:*

# Restart workers
sudo supervisorctl restart shopyflow-worker:*

# Check Redis connection
redis-cli ping
```

### Issue: Database Connection Failed

```bash
# Check MySQL status
sudo systemctl status mysql

# Test connection
mysql -u shopyflow -p -h localhost shopyflow

# Check Laravel config
php artisan config:clear
```

---

**Deployment Complete! 🚀**

Your ShopyFlow application is now running in production!

Monitor regularly and keep your system updated for optimal performance and security.
