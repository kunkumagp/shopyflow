# 🚀 ShopyFlow - Marketing Automation SaaS

**Complete Marketing Automation Platform with Lead Management, Email Campaigns, Deal Pipeline & Payment Processing**

![Laravel](https://img.shields.io/badge/Laravel-11+-FF2D20?style=flat&logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=flat&logo=react&logoColor=black)
![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?style=flat&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat&logo=mysql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7.0-DC382D?style=flat&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat&logo=docker&logoColor=white)

---

## 📋 Table of Contents
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [Configuration](#-configuration)
- [Development](#-development)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [API Documentation](#-api-documentation)
- [Integrations](#-integrations)
- [Troubleshooting](#-troubleshooting)
- [License](#-license)

---

## ✨ Features

### 🎯 Lead Management
- ✅ Lead capture with validation
- ✅ Lead status tracking (New, Contacted, Qualified, Converted, Lost)
- ✅ Search and filter capabilities
- ✅ Activity logging and tracking
- ✅ Automatic HubSpot sync

### 💰 Deal Pipeline
- ✅ Visual Kanban board (Drag & Drop)
- ✅ 4-stage pipeline (Lead, Proposal, Negotiation, Won)
- ✅ Deal value tracking
- ✅ Stage transition analytics
- ✅ Real-time statistics

### 💳 Payment Processing
- ✅ Stripe integration (Checkout & Webhooks)
- ✅ Multiple subscription plans (Starter, Professional, Enterprise)
- ✅ Payment history tracking
- ✅ Revenue analytics
- ✅ Transaction status monitoring

### 📧 Email Automation
- ✅ Welcome email workflow
- ✅ 5-sequence nurture campaign
- ✅ Thank you emails for payments
- ✅ Re-engagement campaigns
- ✅ Abandoned checkout recovery
- ✅ Email delivery tracking (sent, delivered, opened, clicked)

### 🔗 Integrations
- ✅ **HubSpot CRM**: Contact sync, deal management, workflow triggers
- ✅ **Stripe Payments**: Checkout, subscriptions, webhooks
- ✅ **SendGrid/SMTP**: Transactional emails
- ✅ **Redis**: Caching & queue management

### 📊 Analytics Dashboard
- ✅ Real-time metrics (Leads, Deals, Revenue, Conversion Rate)
- ✅ Conversion funnel visualization
- ✅ Deal distribution by stage
- ✅ Monthly trend analysis
- ✅ Interactive charts (Recharts)

### 🛡️ Security & Performance
- ✅ Laravel Sanctum authentication
- ✅ CSRF protection
- ✅ Rate limiting
- ✅ Queue-based async processing
- ✅ Database transactions
- ✅ Error logging and monitoring

---

## 🛠️ Tech Stack

### Backend
- **Framework**: Laravel 11+
- **Language**: PHP 8.2+
- **Database**: MySQL 8.0
- **Cache/Queue**: Redis 7.0
- **Authentication**: Laravel Sanctum
- **Testing**: PHPUnit

### Frontend
- **Framework**: React 18.2.0
- **Routing**: React Router DOM 6.20.0
- **HTTP Client**: Axios 1.6.2
- **Charts**: Recharts 2.10.0
- **Payments**: @stripe/stripe-js 2.2.0

### DevOps
- **Containerization**: Docker & Docker Compose
- **Web Server**: Nginx
- **Process Manager**: Supervisor
- **Queue Worker**: Laravel Queue
- **Scheduler**: Laravel Task Scheduling

---

## 📦 Prerequisites

### Local Development
- PHP 8.2+
- Composer 2.x
- Node.js 18.x+
- MySQL 8.0+
- Redis 7.x

### Docker Deployment
- Docker 20.x+
- Docker Compose 2.x+

### External Services
- Stripe account (test/live keys)
- HubSpot account with private app
- SendGrid account (or SMTP server)

---

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone repository
git clone https://github.com/yourusername/shopyflow.git
cd shopyflow/project

# Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Update .env files with your credentials
# (See Configuration section below)

# Start services
docker-compose up -d

# Run migrations
docker-compose exec backend php artisan migrate --seed

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
```

### Option 2: Manual Setup

#### Backend Setup

```bash
cd backend

# Install dependencies
composer install

# Configure environment
cp .env.example .env
php artisan key:generate

# Update .env with database credentials

# Run migrations
php artisan migrate --seed

# Start Laravel server
php artisan serve

# Start queue worker
php artisan queue:work
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Update .env with API URL

# Start development server
npm start
```

---

## 📁 Project Structure

```
shopyflow/project/
├── backend/                    # Laravel Backend
│   ├── app/
│   │   ├── Http/Controllers/  # API Controllers
│   │   ├── Models/            # Eloquent Models (7 models)
│   │   ├── Jobs/              # Queue Jobs (7 jobs)
│   │   ├── Mail/              # Mailable Classes (5 email types)
│   │   ├── Services/          # Business Logic Services
│   │   └── Validators/        # Custom Validators
│   ├── database/
│   │   ├── migrations/        # Database Schema (7 tables)
│   │   ├── factories/         # Model Factories (3 factories)
│   │   └── seeders/           # Database Seeders
│   ├── resources/views/emails/ # Email Templates (5 Blade files)
│   ├── routes/api.php         # API Routes
│   ├── tests/                 # PHPUnit Tests
│   └── Dockerfile
├── frontend/                   # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/        # Reusable Components (5)
│   │   ├── hooks/             # Custom Hooks (4)
│   │   ├── layouts/           # Layout Components (2)
│   │   ├── pages/             # Page Components (5)
│   │   ├── services/          # API Services (3)
│   │   ├── App.jsx            # Main App Component
│   │   └── App.css            # Global Styles
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml          # Docker Services
├── nginx.conf                  # Nginx Configuration
├── supervisor-shopyflow.conf   # Supervisor Configuration
├── DEPLOYMENT.md               # Deployment Guide
├── TESTING.md                  # Testing Documentation
└── README.md                   # This file
```

---

## ⚙️ Configuration

### Backend Environment (.env)

```env
# Application
APP_NAME=ShopyFlow
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

# Database
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=shopyflow
DB_USERNAME=root
DB_PASSWORD=

# Redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
CACHE_DRIVER=redis
QUEUE_CONNECTION=redis
SESSION_DRIVER=redis

# Mail (SendGrid Example)
MAIL_MAILER=smtp
MAIL_HOST=smtp.sendgrid.net
MAIL_PORT=587
MAIL_USERNAME=apikey
MAIL_PASSWORD=your_sendgrid_api_key
MAIL_FROM_ADDRESS=noreply@yourdomain.com

# Stripe
STRIPE_KEY=pk_test_your_publishable_key
STRIPE_SECRET=sk_test_your_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# HubSpot
HUBSPOT_ACCESS_TOKEN=your_private_app_token
HUBSPOT_PORTAL_ID=your_portal_id
```

### Frontend Environment (.env)

```env
# API Configuration
REACT_APP_API_URL=http://localhost:8000/api

# Stripe
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
```

---

## 💻 Development

### Backend Commands

```bash
# Code quality
composer format          # Format code with Pint
composer analyse         # Static analysis with PHPStan

# Database
php artisan migrate      # Run migrations
php artisan migrate:fresh --seed  # Fresh DB with demo data
php artisan db:seed      # Seed data only

# Cache management
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear

# Queue management
php artisan queue:work   # Process queue jobs
php artisan queue:listen # Process with auto-reload
php artisan queue:failed # List failed jobs
php artisan queue:retry all  # Retry failed jobs

# Testing
php artisan test         # Run all tests
php artisan test --coverage  # With coverage
```

### Frontend Commands

```bash
# Development
npm start               # Start dev server (port 3000)
npm run build          # Production build
npm test               # Run tests
npm run lint           # Lint code
npm run format         # Format with Prettier
```

### Database Seeder Data

The seeder creates:
- **Admin User**: admin@shopyflow.com / password
- **16 Demo Leads**: Distributed across all statuses
  - 5 New leads
  - 3 Contacted leads
  - 2 Qualified leads
  - 4 Converted leads
  - 2 Lost leads
- **7 Demo Deals**: Associated with converted leads
- **4 Demo Payments**: For won deals
- **Multiple Email Logs**: Tracking email delivery

---

## 🧪 Testing

### Run Backend Tests

```bash
cd backend

# Run all tests
php artisan test

# Run with coverage
php artisan test --coverage

# Run specific test
php artisan test tests/Feature/LeadControllerTest.php
```

### Test Coverage

- **Feature Tests**: LeadControllerTest (9 test methods)
  - API endpoint testing (list, create, update, delete)
  - Search and filter functionality
  - Validation testing
  
- **Unit Tests**: LeadModelTest (9 test methods)
  - Model relationships
  - Helper methods
  - Soft deletes
  - Attribute casting

See [TESTING.md](TESTING.md) for comprehensive testing guide.

---

## 🌐 Deployment

### Docker Deployment

```bash
# Production build
docker-compose -f docker-compose.prod.yml up -d

# Run migrations
docker-compose exec backend php artisan migrate --force

# Optimize Laravel
docker-compose exec backend php artisan config:cache
docker-compose exec backend php artisan route:cache
docker-compose exec backend php artisan view:cache
```

### Manual Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for:
- Server setup and requirements
- Nginx configuration
- SSL certificate setup (Let's Encrypt)
- Supervisor configuration for queue workers
- Production optimization
- Security best practices
- Monitoring and maintenance

---

## 📡 API Documentation

### Authentication

```bash
POST /api/register
POST /api/login
POST /api/logout
```

### Leads

```bash
GET    /api/leads              # List all leads
POST   /api/leads              # Create new lead
GET    /api/leads/{id}         # Get single lead
PUT    /api/leads/{id}         # Update lead
DELETE /api/leads/{id}         # Delete lead (soft delete)
POST   /api/leads/{id}/mark-as-lost  # Mark lead as lost
```

**Query Parameters:**
- `search`: Search by name or email
- `status`: Filter by status (new, contacted, qualified, converted, lost)

**Example Request:**
```bash
curl -X POST http://localhost:8000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "source": "website",
    "status": "new"
  }'
```

### Deals

```bash
GET  /api/deals                # List all deals
POST /api/deals/{id}/update-stage  # Update deal stage
POST /api/deals/{id}/update-status # Update deal status
```

### Payments

```bash
GET  /api/payments             # List all payments
GET  /api/payments/statistics  # Payment statistics
```

### Dashboard

```bash
GET  /api/dashboard            # Get analytics data
```

**Response:**
```json
{
  "total_leads": 150,
  "total_deals": 45,
  "total_revenue": 125000,
  "conversion_rate": 30,
  "funnel_data": [...],
  "deal_distribution": [...],
  "monthly_trends": [...]
}
```

### Stripe Checkout

```bash
POST /api/stripe/create-checkout-session
POST /api/stripe/webhook       # Stripe webhook handler
```

### HubSpot Webhook

```bash
POST /api/hubspot/webhook      # HubSpot webhook handler
```

---

## 🔗 Integrations

### Stripe Integration

1. **Create Stripe Account**: https://stripe.com
2. **Get API Keys**: Dashboard → Developers → API keys
3. **Configure Webhooks**:
   - Endpoint: `https://yourdomain.com/api/stripe/webhook`
   - Events: `payment_intent.succeeded`, `checkout.session.completed`
4. **Test Cards**:
   - Success: `4242 4242 4242 4242`
   - Decline: `4000 0000 0000 0002`

### HubSpot Integration

1. **Create Private App**: Settings → Integrations → Private Apps
2. **Required Scopes**:
   - `crm.objects.contacts.read/write`
   - `crm.objects.deals.read/write`
   - `crm.schemas.contacts.read`
3. **Get Access Token**: Copy token to `.env`
4. **Configure Webhook** (optional):
   - Endpoint: `https://yourdomain.com/api/hubspot/webhook`

### Email Configuration (SendGrid)

1. **Create SendGrid Account**: https://sendgrid.com
2. **Create API Key**: Settings → API Keys
3. **Verify Sender Identity**: Settings → Sender Authentication
4. **Update .env**:
```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.sendgrid.net
MAIL_PORT=587
MAIL_USERNAME=apikey
MAIL_PASSWORD=SG.your_api_key_here
```

---

## 🎨 Frontend Routes

### Public Routes
- `/` - Landing page with hero, features, pricing
- `/login` - User login
- `/register` - User registration

### Admin Routes (Protected)
- `/admin/analytics` - Dashboard with metrics and charts
- `/admin/leads` - Lead management (CRUD, search, filter)
- `/admin/deals` - Deal pipeline (Kanban board)
- `/admin/payments` - Payment history and statistics

---

## 🎯 Key Features Explained

### Email Automation Workflows

1. **Welcome Email**: Sent immediately after lead capture
2. **Nurture Sequence**: 5-email series over 2 weeks
   - Day 1: Introduction
   - Day 3: Feature highlight
   - Day 7: Case study
   - Day 10: Special offer
   - Day 14: Final call-to-action
3. **Thank You Email**: Sent after successful payment
4. **Re-engagement**: Sent to inactive leads (30+ days)
5. **Abandoned Checkout**: Sent if payment fails

### HubSpot Sync Process

```php
// Automatically syncs on:
1. Lead creation → Create HubSpot contact
2. Lead update → Update HubSpot contact
3. Deal creation → Create HubSpot deal
4. Deal stage change → Update HubSpot deal
5. Payment success → Update deal status to 'Won'
```

### Payment Flow

1. User clicks "Subscribe Now" on pricing plan
2. Frontend creates Stripe checkout session
3. User completes payment on Stripe
4. Stripe sends webhook to backend
5. Backend creates payment record
6. Backend creates/updates deal as "Won"
7. Backend sends thank you email
8. Frontend redirects to success page

---

## 🐛 Troubleshooting

### Common Issues

#### 1. Queue Jobs Not Processing

```bash
# Check queue worker status
php artisan queue:work --once

# View failed jobs
php artisan queue:failed

# Retry failed jobs
php artisan queue:retry all

# Clear queue
php artisan queue:clear
```

#### 2. CORS Errors

Update `backend/config/cors.php`:
```php
'allowed_origins' => ['http://localhost:3000'],
```

#### 3. Database Connection Failed

```bash
# Check MySQL status
sudo systemctl status mysql

# Test connection
mysql -u root -p

# Reset migrations
php artisan migrate:fresh
```

#### 4. Stripe Webhook Verification Failed

```bash
# Use Stripe CLI for local testing
stripe listen --forward-to localhost:8000/api/stripe/webhook

# Copy webhook secret to .env
STRIPE_WEBHOOK_SECRET=whsec_...
```

#### 5. HubSpot Sync Failing

```bash
# Check logs
tail -f storage/logs/laravel.log | grep HubSpot

# Verify token
curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://api.hubapi.com/crm/v3/objects/contacts
```

---

## 📊 Performance Optimization

### Backend
- ✅ OPcache enabled
- ✅ Redis caching for sessions and data
- ✅ Database query optimization with indexes
- ✅ Queue-based async processing
- ✅ Route and config caching

### Frontend
- ✅ Code splitting with React Router
- ✅ Lazy loading components
- ✅ Optimized bundle size
- ✅ Browser caching for static assets
- ✅ Gzip compression

---

## 🔐 Security Features

- ✅ CSRF protection (Laravel default)
- ✅ SQL injection prevention (Eloquent ORM)
- ✅ XSS protection (Blade templating)
- ✅ Rate limiting on API endpoints
- ✅ Webhook signature verification
- ✅ Encrypted database passwords
- ✅ HTTPS enforcement in production
- ✅ Security headers (Nginx)
- ✅ Input validation and sanitization

---

## 📈 Monitoring

### Application Logs

```bash
# Laravel logs
tail -f backend/storage/logs/laravel.log

# Nginx access logs
tail -f /var/log/nginx/access.log

# Nginx error logs
tail -f /var/log/nginx/error.log
```

### Queue Monitoring

```bash
# Check queue status
php artisan queue:work --once

# Monitor failed jobs
php artisan queue:failed

# View queue statistics
php artisan queue:monitor
```

### Database Monitoring

```sql
-- Check table sizes
SELECT 
  table_name,
  ROUND((data_length + index_length) / 1024 / 1024, 2) AS 'Size (MB)'
FROM information_schema.tables
WHERE table_schema = 'shopyflow'
ORDER BY (data_length + index_length) DESC;

-- Check slow queries
SELECT * FROM mysql.slow_log ORDER BY start_time DESC LIMIT 10;
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Support

For support, email support@shopyflow.com or open an issue in the repository.

---

## 🎉 Acknowledgments

- Laravel Framework
- React Team
- Stripe API
- HubSpot API
- SendGrid
- All open-source contributors

---

## 📞 Contact

- **Website**: https://shopyflow.com
- **Email**: info@shopyflow.com
- **GitHub**: https://github.com/yourusername/shopyflow

---

**Built with ❤️ using Laravel & React**

🚀 **Start automating your marketing today!**
