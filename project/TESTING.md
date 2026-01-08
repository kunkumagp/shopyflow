# ShopyFlow - Testing Guide

## 📋 Table of Contents
1. [Running Tests](#running-tests)
2. [Database Setup](#database-setup)
3. [Testing API Endpoints](#testing-api-endpoints)
4. [Manual Testing](#manual-testing)

---

## 🧪 Running Tests

### Backend Tests (PHPUnit)

```bash
cd backend

# Run all tests
php artisan test

# Run with coverage
php artisan test --coverage

# Run specific test file
php artisan test tests/Feature/LeadControllerTest.php

# Run specific test method
php artisan test --filter test_can_create_lead
```

### Test Structure

```
backend/tests/
├── Feature/
│   └── LeadControllerTest.php    # API endpoint tests
└── Unit/
    └── LeadModelTest.php          # Model logic tests
```

### Available Tests

**Feature Tests (LeadControllerTest):**
- ✅ `test_can_list_leads` - GET /api/leads
- ✅ `test_can_create_lead` - POST /api/leads
- ✅ `test_cannot_create_lead_with_invalid_email` - Validation
- ✅ `test_can_update_lead` - PUT /api/leads/{id}
- ✅ `test_can_mark_lead_as_lost` - POST /api/leads/{id}/mark-as-lost
- ✅ `test_can_delete_lead` - DELETE /api/leads/{id}
- ✅ `test_can_search_leads` - Search functionality
- ✅ `test_can_filter_leads_by_status` - Filter functionality

**Unit Tests (LeadModelTest):**
- ✅ `test_lead_has_deals_relationship`
- ✅ `test_lead_has_email_logs_relationship`
- ✅ `test_lead_has_deal_helper_method`
- ✅ `test_lead_is_new_helper`
- ✅ `test_lead_is_converted_helper`
- ✅ `test_lead_is_lost_helper`
- ✅ `test_lead_soft_deletes`
- ✅ `test_lead_casts_attributes_correctly`
- ✅ `test_lead_fillable_attributes`

---

## 🗄️ Database Setup

### Create Test Database

```bash
# Create .env.testing file
cp .env .env.testing

# Update database settings in .env.testing
DB_CONNECTION=mysql
DB_DATABASE=shopyflow_testing
```

### Run Migrations

```bash
# Fresh migrations for testing
php artisan migrate:fresh --env=testing

# With seeders
php artisan migrate:fresh --seed --env=testing
```

### Seed Demo Data

```bash
# Seed database with demo data
php artisan db:seed

# This creates:
# - 1 admin user (admin@shopyflow.com / password)
# - 16 demo leads (various statuses)
# - 7 demo deals
# - 4 demo payments
# - Multiple email logs
```

---

## 🔌 Testing API Endpoints

### Using cURL

#### Create Lead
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

#### List Leads (Authenticated)
```bash
curl -X GET http://localhost:8000/api/leads \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Accept: application/json"
```

#### Update Lead
```bash
curl -X PUT http://localhost:8000/api/leads/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Updated",
    "status": "contacted"
  }'
```

#### Mark Lead as Lost
```bash
curl -X POST http://localhost:8000/api/leads/1/mark-as-lost \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Accept: application/json"
```

#### Get Dashboard Analytics
```bash
curl -X GET http://localhost:8000/api/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Accept: application/json"
```

### Using Postman

Import this collection:

```json
{
  "info": {
    "name": "ShopyFlow API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Create Lead",
      "request": {
        "method": "POST",
        "url": "{{base_url}}/api/leads",
        "body": {
          "mode": "raw",
          "raw": "{\"name\":\"John Doe\",\"email\":\"john@example.com\",\"source\":\"website\"}"
        }
      }
    }
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:8000"
    }
  ]
}
```

---

## 🧪 Manual Testing

### 1. Test Lead Creation Flow

1. Open http://localhost:3000
2. Scroll to "Get Started" section
3. Fill in the form:
   - Name: Test User
   - Email: test@example.com
   - Phone: +1234567890
4. Click "Start Free Trial"
5. ✅ Should see success message
6. ✅ Check database: `SELECT * FROM leads WHERE email='test@example.com'`
7. ✅ Check Laravel logs: `tail -f storage/logs/laravel.log`

### 2. Test Stripe Checkout

1. Go to http://localhost:3000
2. Scroll to Pricing section
3. Click "Subscribe Now" on any plan
4. Use Stripe test card: `4242 4242 4242 4242`
5. Expiry: Any future date (e.g., 12/26)
6. CVC: Any 3 digits (e.g., 123)
7. ✅ Should redirect to success page
8. ✅ Check payments table: `SELECT * FROM payments`
9. ✅ Check deals table for new won deal

### 3. Test Email Automation

```bash
# Manually dispatch job
php artisan tinker

# In tinker:
$lead = \App\Models\Lead::first();
\App\Jobs\SendWelcomeEmail::dispatch($lead);

# Check queue
php artisan queue:work --once

# Check email logs
SELECT * FROM email_logs WHERE lead_id = 1;
```

### 4. Test HubSpot Sync

```bash
# Manually sync lead to HubSpot
php artisan tinker

$lead = \App\Models\Lead::first();
\App\Jobs\SyncLeadToHubSpot::dispatch($lead);

# Run queue
php artisan queue:work --once

# Check logs
tail -f storage/logs/laravel.log | grep HubSpot
```

### 5. Test Admin Dashboard

1. Go to http://localhost:3000/admin/analytics
2. ✅ Check all 4 metric cards display correctly
3. ✅ Verify charts render (funnel, pie, trends)
4. Navigate to Leads page
5. ✅ Test search functionality
6. ✅ Test status filter
7. ✅ Test create new lead modal
8. ✅ Test edit lead
9. ✅ Test mark as lost
10. Navigate to Deals page
11. ✅ Test drag-and-drop between stages
12. ✅ Verify deal totals update
13. Navigate to Payments page
14. ✅ Verify payment statistics
15. ✅ Check payment table

---

## 🔍 Testing Webhooks

### Stripe Webhook (Local Testing)

1. Install Stripe CLI:
```bash
brew install stripe/stripe-cli/stripe
```

2. Login to Stripe:
```bash
stripe login
```

3. Forward webhooks to local:
```bash
stripe listen --forward-to localhost:8000/api/stripe/webhook
```

4. Copy the webhook signing secret and add to `.env`:
```env
STRIPE_WEBHOOK_SECRET=whsec_...
```

5. Test webhook:
```bash
stripe trigger payment_intent.succeeded
```

### HubSpot Webhook (Local Testing)

1. Use ngrok to expose local server:
```bash
ngrok http 8000
```

2. Configure HubSpot webhook URL:
```
https://your-ngrok-url.ngrok.io/api/hubspot/webhook
```

3. Test by updating contact in HubSpot

---

## 📊 Performance Testing

### Load Testing with Apache Bench

```bash
# Test lead creation endpoint
ab -n 100 -c 10 -p lead.json -T application/json http://localhost:8000/api/leads

# lead.json content:
# {"name":"Test","email":"test@example.com","source":"website"}
```

### Database Query Optimization

```bash
# Enable query logging
php artisan tinker

DB::enableQueryLog();
// Run your test
DB::getQueryLog();
```

---

## ✅ Testing Checklist

### Backend
- [ ] All PHPUnit tests pass
- [ ] API endpoints return correct responses
- [ ] Validation rules work correctly
- [ ] Database relationships intact
- [ ] Queue jobs execute successfully
- [ ] Email sending works
- [ ] HubSpot sync functional
- [ ] Stripe payments process

### Frontend
- [ ] Landing page renders correctly
- [ ] Lead form submits successfully
- [ ] Stripe checkout completes
- [ ] Admin dashboard loads
- [ ] All charts render
- [ ] CRUD operations work
- [ ] Drag-and-drop functions
- [ ] Search/filter works
- [ ] Mobile responsive

### Integration
- [ ] Frontend → Backend API calls succeed
- [ ] Stripe webhook triggers correctly
- [ ] HubSpot webhook triggers correctly
- [ ] Email automation triggers
- [ ] Queue workers process jobs
- [ ] Database transactions complete

---

## 🐛 Common Issues

### Tests Failing

**Issue:** Tests fail with database errors
```bash
# Solution: Reset test database
php artisan migrate:fresh --env=testing
```

**Issue:** Class not found errors
```bash
# Solution: Regenerate autoload
composer dump-autoload
php artisan clear-compiled
php artisan config:clear
```

### Queue Not Processing

**Issue:** Jobs stuck in queue
```bash
# Solution: Restart queue worker
php artisan queue:restart
php artisan queue:work
```

### Email Not Sending

**Issue:** Emails not delivered
```bash
# Solution: Check mail configuration
php artisan config:cache
# Use Mailtrap for testing: https://mailtrap.io
```

---

## 📝 Writing New Tests

### Example Feature Test

```php
public function test_new_feature()
{
    // Arrange
    $lead = Lead::factory()->create();
    
    // Act
    $response = $this->actingAs($this->user)
        ->postJson('/api/endpoint', ['data' => 'value']);
    
    // Assert
    $response->assertStatus(200);
    $this->assertDatabaseHas('table', ['field' => 'value']);
}
```

### Example Unit Test

```php
public function test_model_method()
{
    // Arrange
    $model = Lead::factory()->create();
    
    // Act
    $result = $model->someMethod();
    
    // Assert
    $this->assertTrue($result);
    $this->assertEquals('expected', $model->field);
}
```

---

## 🎯 Test Coverage Goals

- **Controllers**: > 80% coverage
- **Models**: > 90% coverage
- **Services**: > 85% coverage
- **Jobs**: > 75% coverage

Run coverage report:
```bash
php artisan test --coverage --min=80
```

---

**Happy Testing! 🚀**
