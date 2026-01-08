<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\LeadController;
use App\Http\Controllers\StripeCheckoutController;
use App\Http\Controllers\HubSpotWebhookController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\DashboardController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes (no authentication required)
Route::prefix('api')->group(function () {
    
    // Lead creation from landing page
    Route::post('/leads', [LeadController::class, 'store']);

    // Stripe webhook (must be public for Stripe to call)
    Route::post('/stripe/webhook', [StripeCheckoutController::class, 'webhook']);

    // HubSpot webhooks (must be public for HubSpot to call)
    Route::post('/hubspot/webhook', [HubSpotWebhookController::class, 'handle']);
    Route::post('/hubspot/log', [HubSpotWebhookController::class, 'logEvent']);

    // Payment success/cancel pages (accessible from Stripe redirect)
    Route::post('/payment/success', [PaymentController::class, 'confirmSuccess']);
    Route::post('/stripe/success', [StripeCheckoutController::class, 'success']);
    Route::post('/stripe/cancel', [StripeCheckoutController::class, 'cancel']);
});

// Protected routes (require authentication - to be implemented)
Route::prefix('api')->middleware(['auth:sanctum'])->group(function () {
    
    // Lead management
    Route::get('/leads', [LeadController::class, 'index']);
    Route::get('/leads/{lead}', [LeadController::class, 'show']);
    Route::put('/leads/{lead}', [LeadController::class, 'update']);
    Route::delete('/leads/{lead}', [LeadController::class, 'destroy']);
    Route::post('/leads/{lead}/lost', [LeadController::class, 'markAsLost']);

    // Stripe checkout
    Route::post('/stripe/create-session', [StripeCheckoutController::class, 'createSession']);

    // Payments
    Route::get('/payments', [PaymentController::class, 'index']);
    Route::get('/payments/{payment}', [PaymentController::class, 'show']);
    Route::get('/payments/statistics', [PaymentController::class, 'statistics']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);
});

// Alternative: Routes without authentication for development/testing
// Uncomment these and comment out the protected routes above if you want to test without auth
/*
Route::prefix('api')->group(function () {
    // Lead management
    Route::get('/leads', [LeadController::class, 'index']);
    Route::get('/leads/{lead}', [LeadController::class, 'show']);
    Route::put('/leads/{lead}', [LeadController::class, 'update']);
    Route::delete('/leads/{lead}', [LeadController::class, 'destroy']);
    Route::post('/leads/{lead}/lost', [LeadController::class, 'markAsLost']);

    // Stripe checkout
    Route::post('/stripe/create-session', [StripeCheckoutController::class, 'createSession']);

    // Payments
    Route::get('/payments', [PaymentController::class, 'index']);
    Route::get('/payments/{payment}', [PaymentController::class, 'show']);
    Route::get('/payments/statistics', [PaymentController::class, 'statistics']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);
});
*/
