# ShopyFlow - Marketing Automation SaaS

## SECTION 1 – Backend Models & Migrations ✅

### Created Models

All models have been created in `backend/app/Models/`:

1. **User** (`User.php`)
   - Fields: id, name, email, password, role (admin/sales)
   - Methods: `isAdmin()`, `isSales()`
   - Authentication ready with Laravel's Authenticatable

2. **Lead** (`Lead.php`)
   - Fields: id, name, email, phone, source, status (new/contacted/qualified/converted/lost), hubspot_contact_id
   - Relationships: hasOne Deal, hasMany EmailLogs
   - Soft deletes enabled
   - Scopes: `status()`, helper methods: `isConverted()`, `isLost()`

3. **Deal** (`Deal.php`)
   - Fields: id, lead_id, hubspot_deal_id, stage (new/proposal/negotiation/won/lost), value, closed_at
   - Relationships: belongsTo Lead, hasMany Payments
   - Soft deletes enabled
   - Methods: `isWon()`, `isLost()`, `totalPaid()`

4. **Payment** (`Payment.php`)
   - Fields: id, deal_id, stripe_session_id, amount, status (pending/paid/failed), paid_at
   - Relationships: belongsTo Deal
   - Scopes: `paid()`, `pending()`
   - Methods: `isPaid()`, `isPending()`, `isFailed()`

5. **EmailLog** (`EmailLog.php`)
   - Fields: id, lead_id, type, opened, sent_at
   - Relationships: belongsTo Lead
   - Scopes: `opened()`, `type()`
   - Methods: `markAsOpened()`

6. **ActivityLog** (`ActivityLog.php`)
   - Fields: id, model_type, model_id, action, message
   - Polymorphic relationship to any model
   - Static method: `log()` for easy logging
   - Scope: `action()`

7. **StatsDaily** (`StatsDaily.php`)
   - Fields: id, date, total_leads, total_sales, conversions
   - Scopes: `forDate()`, `dateRange()`
   - Computed attributes: `conversion_rate`, `average_sale`

### Created Migrations

All migrations have been created in `backend/database/migrations/`:

1. `2024_01_01_000001_create_users_table.php` - Users, password resets, and sessions
2. `2024_01_01_000002_create_leads_table.php` - Leads with soft deletes and indexes
3. `2024_01_01_000003_create_deals_table.php` - Deals with foreign keys and soft deletes
4. `2024_01_01_000004_create_payments_table.php` - Payments with Stripe integration
5. `2024_01_01_000005_create_email_logs_table.php` - Email tracking
6. `2024_01_01_000006_create_activity_logs_table.php` - Activity logging with polymorphic support
7. `2024_01_01_000007_create_stats_dailies_table.php` - Daily statistics

### Key Features Implemented

✅ All fillable fields defined  
✅ Proper relationships (hasOne, hasMany, belongsTo, morphMany)  
✅ Soft deletes on Lead and Deal models  
✅ Timestamps on all models  
✅ Database indexes for performance  
✅ Foreign key constraints with cascade deletes  
✅ Enum fields for status/stage/role validation  
✅ Helper methods for common checks  
✅ Scopes for query filtering  
✅ Type casting for dates and decimals  

### Next Steps

Run these commands to set up your Laravel application:

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
```

---

**Ready for SECTION 2 – Backend Controllers & API Routes**

Please confirm to proceed to the next section.
