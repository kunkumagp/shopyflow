# ShopyFlow - Deployment Checklist

Use this checklist to ensure everything is properly configured before deploying to production.

---

## 📋 Pre-Deployment Checklist

### ☐ 1. Environment Configuration

#### Backend (.env)
- [ ] Set `APP_ENV=production`
- [ ] Set `APP_DEBUG=false`
- [ ] Generate new `APP_KEY` with `php artisan key:generate`
- [ ] Set correct `APP_URL` (https://yourdomain.com)
- [ ] Configure database credentials
  - [ ] `DB_HOST`
  - [ ] `DB_DATABASE`
  - [ ] `DB_USERNAME`
  - [ ] `DB_PASSWORD`
- [ ] Configure Redis connection
  - [ ] `REDIS_HOST`
  - [ ] `REDIS_PASSWORD` (if applicable)
- [ ] Set up email configuration
  - [ ] `MAIL_MAILER`
  - [ ] `MAIL_HOST`
  - [ ] `MAIL_PORT`
  - [ ] `MAIL_USERNAME`
  - [ ] `MAIL_PASSWORD`
  - [ ] `MAIL_FROM_ADDRESS`
- [ ] Add Stripe API keys (LIVE mode)
  - [ ] `STRIPE_KEY=pk_live_...`
  - [ ] `STRIPE_SECRET=sk_live_...`
  - [ ] `STRIPE_WEBHOOK_SECRET=whsec_...`
- [ ] Add HubSpot credentials
  - [ ] `HUBSPOT_ACCESS_TOKEN`
  - [ ] `HUBSPOT_PORTAL_ID`
- [ ] Set session security
  - [ ] `SESSION_SECURE_COOKIE=true`
  - [ ] `SESSION_SAME_SITE=strict`
- [ ] Configure SANCTUM domains
  - [ ] `SANCTUM_STATEFUL_DOMAINS`
  - [ ] `SESSION_DOMAIN`

#### Frontend (.env)
- [ ] Set production API URL
  - [ ] `REACT_APP_API_URL=https://yourdomain.com/api`
- [ ] Set Stripe publishable key (LIVE)
  - [ ] `REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_live_...`

---

### ☐ 2. Code Quality & Testing

#### Backend Tests
- [ ] Run all PHPUnit tests: `php artisan test`
- [ ] Ensure no failing tests
- [ ] Check test coverage is acceptable

#### Code Quality
- [ ] Run linter/formatter
- [ ] Review code for security issues
- [ ] Remove any debug statements
- [ ] Check for exposed API keys or secrets

---

### ☐ 3. Database Setup

#### Production Database
- [ ] Create production database
- [ ] Create database user with appropriate permissions
- [ ] Run migrations: `php artisan migrate --force`
- [ ] Seed initial data if needed: `php artisan db:seed`
- [ ] Create database backup strategy

#### Database Optimization
- [ ] Verify indexes are in place
- [ ] Check foreign key constraints
- [ ] Review query performance
- [ ] Set up automated backups

---

### ☐ 4. External Service Configuration

#### Stripe
- [ ] Switch from test to live mode
- [ ] Configure webhook endpoint: `https://yourdomain.com/api/stripe/webhook`
- [ ] Enable required webhook events:
  - [ ] `payment_intent.succeeded`
  - [ ] `checkout.session.completed`
  - [ ] `payment_intent.payment_failed`
- [ ] Copy webhook signing secret to `.env`
- [ ] Test with real payment (small amount)

#### HubSpot
- [ ] Create private app in production HubSpot account
- [ ] Grant required scopes:
  - [ ] `crm.objects.contacts.read`
  - [ ] `crm.objects.contacts.write`
  - [ ] `crm.objects.deals.read`
  - [ ] `crm.objects.deals.write`
- [ ] Copy access token to `.env`
- [ ] Configure webhook endpoint (optional): `https://yourdomain.com/api/hubspot/webhook`
- [ ] Test contact creation

#### Email Service (SendGrid/SMTP)
- [ ] Set up production email account
- [ ] Verify sender domain
- [ ] Configure SPF and DKIM records
- [ ] Test email sending
- [ ] Set up email templates (if using provider's templates)

---

### ☐ 5. Server Setup

#### Server Requirements
- [ ] Ubuntu 20.04+ (or compatible OS)
- [ ] PHP 8.2+ installed with required extensions
- [ ] MySQL 8.0+ installed and secured
- [ ] Redis 7+ installed
- [ ] Nginx installed
- [ ] Supervisor installed
- [ ] Node.js 18+ (for building frontend)
- [ ] Composer installed
- [ ] Git installed

#### Security
- [ ] Firewall configured (UFW)
  - [ ] Allow port 80 (HTTP)
  - [ ] Allow port 443 (HTTPS)
  - [ ] Allow port 22 (SSH)
  - [ ] Deny all other ports
- [ ] SSH key authentication enabled
- [ ] Root login disabled
- [ ] fail2ban installed and configured
- [ ] Regular security updates enabled

---

### ☐ 6. SSL/HTTPS Setup

#### Let's Encrypt
- [ ] Install certbot
- [ ] Generate SSL certificate: `certbot --nginx -d yourdomain.com`
- [ ] Verify certificate is valid
- [ ] Set up auto-renewal
- [ ] Test renewal: `certbot renew --dry-run`
- [ ] Verify HTTPS redirect works

---

### ☐ 7. Application Deployment

#### Backend
- [ ] Clone repository to `/var/www/shopyflow`
- [ ] Run `composer install --no-dev --optimize-autoloader`
- [ ] Set correct file permissions
  - [ ] `sudo chown -R www-data:www-data /var/www/shopyflow`
  - [ ] `sudo chmod -R 755 /var/www/shopyflow`
  - [ ] `sudo chmod -R 775 storage bootstrap/cache`
- [ ] Run optimization commands
  - [ ] `php artisan config:cache`
  - [ ] `php artisan route:cache`
  - [ ] `php artisan view:cache`
  - [ ] `php artisan event:cache`

#### Frontend
- [ ] Navigate to frontend directory
- [ ] Run `npm install`
- [ ] Run `npm run build`
- [ ] Verify build directory created
- [ ] Configure Nginx to serve build files

---

### ☐ 8. Nginx Configuration

- [ ] Copy nginx.conf to `/etc/nginx/sites-available/shopyflow`
- [ ] Update domain name in config
- [ ] Update SSL certificate paths
- [ ] Create symlink to sites-enabled
- [ ] Test configuration: `nginx -t`
- [ ] Reload Nginx: `systemctl reload nginx`
- [ ] Verify frontend loads
- [ ] Verify API endpoints work
- [ ] Test rate limiting

---

### ☐ 9. Queue Workers Setup

#### Supervisor
- [ ] Copy supervisor-shopyflow.conf to `/etc/supervisor/conf.d/`
- [ ] Update file paths in config
- [ ] Reload supervisor: `supervisorctl reread`
- [ ] Update supervisor: `supervisorctl update`
- [ ] Start workers: `supervisorctl start shopyflow-worker:*`
- [ ] Start scheduler: `supervisorctl start shopyflow-schedule`
- [ ] Verify workers are running: `supervisorctl status`

#### Cron Jobs
- [ ] Add Laravel scheduler to crontab
  ```
  * * * * * cd /var/www/shopyflow/backend && php artisan schedule:run >> /dev/null 2>&1
  ```
- [ ] Verify cron is running

---

### ☐ 10. Monitoring & Logging

#### Application Monitoring
- [ ] Set up log rotation for Laravel logs
- [ ] Configure error reporting (optional: Sentry)
- [ ] Set up uptime monitoring (optional: UptimeRobot)
- [ ] Configure performance monitoring (optional: New Relic)

#### Server Monitoring
- [ ] Monitor disk space
- [ ] Monitor memory usage
- [ ] Monitor CPU usage
- [ ] Set up alerts for critical issues

---

### ☐ 11. Performance Optimization

#### Backend
- [ ] Enable OPcache in php.ini
- [ ] Configure PHP-FPM pool settings
- [ ] Set up Redis for caching
- [ ] Set up Redis for sessions
- [ ] Set up Redis for queue
- [ ] Review slow query log

#### Frontend
- [ ] Verify production build is minified
- [ ] Check bundle size is acceptable
- [ ] Enable Gzip compression in Nginx
- [ ] Configure browser caching
- [ ] Consider CDN for static assets

#### Database
- [ ] Optimize MySQL configuration
- [ ] Set up query caching
- [ ] Review indexes
- [ ] Monitor slow queries

---

### ☐ 12. Backup Strategy

- [ ] Set up automated database backups
  - [ ] Daily backups
  - [ ] Retention policy (7-30 days)
  - [ ] Off-site backup storage
- [ ] Set up code repository backups
- [ ] Test restore procedure
- [ ] Document backup/restore process

---

### ☐ 13. Testing in Production

#### Functionality Tests
- [ ] Test landing page loads
- [ ] Test lead form submission
- [ ] Test Stripe checkout (use small amount)
- [ ] Test admin login
- [ ] Test lead creation in admin
- [ ] Test deal pipeline drag-and-drop
- [ ] Test analytics dashboard
- [ ] Test search and filter

#### Integration Tests
- [ ] Verify HubSpot contact sync
- [ ] Verify Stripe webhook processing
- [ ] Verify email delivery
- [ ] Verify queue processing
- [ ] Check activity logs

#### Performance Tests
- [ ] Run load test on API endpoints
- [ ] Check response times
- [ ] Monitor server resources under load

---

### ☐ 14. Security Audit

- [ ] Run security scan (optional: OWASP ZAP)
- [ ] Verify no exposed secrets in code
- [ ] Check for SQL injection vulnerabilities
- [ ] Test XSS protection
- [ ] Verify CSRF protection works
- [ ] Test rate limiting
- [ ] Review file upload security (if applicable)
- [ ] Check for insecure direct object references

---

### ☐ 15. Documentation

- [ ] Update README with production URLs
- [ ] Document deployment process
- [ ] Create runbook for common issues
- [ ] Document backup/restore procedures
- [ ] Create monitoring dashboard (optional)

---

### ☐ 16. DNS & Domain

- [ ] Point domain A record to server IP
- [ ] Configure www subdomain (optional)
- [ ] Verify DNS propagation
- [ ] Test domain access

---

### ☐ 17. Final Checks

- [ ] All environment variables are set correctly
- [ ] SSL certificate is valid and auto-renewing
- [ ] Queue workers are running
- [ ] Cron jobs are configured
- [ ] Logs are being written
- [ ] Backups are configured
- [ ] Monitoring is active
- [ ] All tests pass
- [ ] Documentation is complete

---

### ☐ 18. Post-Deployment

- [ ] Monitor error logs for 24 hours
- [ ] Check queue for failed jobs
- [ ] Verify emails are being sent
- [ ] Monitor server resources
- [ ] Test all critical features
- [ ] Have rollback plan ready

---

## 🚨 Emergency Rollback Plan

If issues arise:

1. **Stop traffic**: Point DNS to maintenance page
2. **Rollback code**: `git checkout previous-stable-tag`
3. **Rollback database**: Restore from backup
4. **Clear caches**: `php artisan cache:clear`
5. **Restart services**: `supervisorctl restart all`
6. **Test**: Verify functionality
7. **Resume traffic**: Point DNS back to server

---

## 📞 Emergency Contacts

- **Server Host**: [Provider name and support number]
- **Domain Registrar**: [Registrar and support]
- **Stripe Support**: https://support.stripe.com
- **HubSpot Support**: https://help.hubspot.com
- **Email Provider**: [Provider support]

---

## ✅ Sign-Off

- [ ] Project Manager approval
- [ ] Technical Lead approval
- [ ] Security review completed
- [ ] QA testing completed
- [ ] Client approval (if applicable)
- [ ] Deployment window scheduled
- [ ] Team notified

---

**Deployment Date**: _______________

**Deployed By**: _______________

**Sign-Off**: _______________

---

**🎉 Ready for Production Deployment!**
