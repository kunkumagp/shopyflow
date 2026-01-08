<?php

namespace App\Http\Controllers;

use App\Models\Deal;
use App\Models\Payment;
use App\Models\ActivityLog;
use App\Jobs\SyncDealToHubSpot;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Stripe\Stripe;
use Stripe\Checkout\Session;

class StripeCheckoutController extends Controller
{
    public function __construct()
    {
        Stripe::setApiKey(config('services.stripe.secret'));
    }

    /**
     * Create a Stripe checkout session.
     */
    public function createSession(Request $request): JsonResponse
    {
        $request->validate([
            'deal_id' => 'required|exists:deals,id',
            'amount' => 'required|numeric|min:1',
            'product_name' => 'nullable|string',
        ]);

        try {
            $deal = Deal::with('lead')->findOrFail($request->deal_id);
            $amount = $request->amount;
            $productName = $request->product_name ?? 'ShopyFlow Product';

            // Update deal value
            $deal->update(['value' => $amount]);

            // Create Stripe checkout session
            $session = Session::create([
                'payment_method_types' => ['card'],
                'line_items' => [[
                    'price_data' => [
                        'currency' => 'usd',
                        'product_data' => [
                            'name' => $productName,
                            'description' => "Purchase for {$deal->lead->name}",
                        ],
                        'unit_amount' => $amount * 100, // Convert to cents
                    ],
                    'quantity' => 1,
                ]],
                'mode' => 'payment',
                'success_url' => config('app.frontend_url') . '/payment/success?session_id={CHECKOUT_SESSION_ID}&deal_id=' . $deal->id,
                'cancel_url' => config('app.frontend_url') . '/payment/cancel?deal_id=' . $deal->id,
                'client_reference_id' => $deal->id,
                'customer_email' => $deal->lead->email,
                'metadata' => [
                    'deal_id' => $deal->id,
                    'lead_id' => $deal->lead_id,
                ],
            ]);

            // Create payment record
            $payment = Payment::create([
                'deal_id' => $deal->id,
                'stripe_session_id' => $session->id,
                'amount' => $amount,
                'status' => 'pending',
            ]);

            // Log activity
            ActivityLog::log($payment, 'created', 'Stripe checkout session created');

            return response()->json([
                'success' => true,
                'session_id' => $session->id,
                'url' => $session->url,
            ]);
        } catch (\Exception $e) {
            Log::error('Error creating Stripe session: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to create checkout session.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Handle successful payment.
     */
    public function success(Request $request): JsonResponse
    {
        $request->validate([
            'session_id' => 'required|string',
        ]);

        try {
            // Retrieve Stripe session
            $session = Session::retrieve($request->session_id);

            if ($session->payment_status === 'paid') {
                $payment = Payment::where('stripe_session_id', $request->session_id)->first();

                if ($payment && $payment->status !== 'paid') {
                    // This will be handled by webhook, but we can return success
                    return response()->json([
                        'success' => true,
                        'message' => 'Payment successful!',
                        'deal_id' => $session->metadata->deal_id,
                    ]);
                }
            }

            return response()->json([
                'success' => false,
                'message' => 'Payment not confirmed yet.',
            ], 400);
        } catch (\Exception $e) {
            Log::error('Error confirming payment: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to confirm payment.',
            ], 500);
        }
    }

    /**
     * Handle cancelled payment.
     */
    public function cancel(Request $request): JsonResponse
    {
        $request->validate([
            'deal_id' => 'required|exists:deals,id',
        ]);

        try {
            $deal = Deal::findOrFail($request->deal_id);
            
            // Log activity
            ActivityLog::log($deal, 'payment_cancelled', 'Payment cancelled by user');

            // TODO: Trigger abandoned cart recovery workflow
            // SendAbandonedCheckoutEmail::dispatch($deal->lead)->delay(now()->addHours(1));

            return response()->json([
                'success' => true,
                'message' => 'Payment cancelled.',
            ]);
        } catch (\Exception $e) {
            Log::error('Error handling payment cancellation: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to handle cancellation.',
            ], 500);
        }
    }

    /**
     * Handle Stripe webhook events.
     */
    public function webhook(Request $request)
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');
        $webhookSecret = config('services.stripe.webhook_secret');

        try {
            $event = \Stripe\Webhook::constructEvent(
                $payload,
                $sigHeader,
                $webhookSecret
            );

            // Handle different event types
            switch ($event->type) {
                case 'checkout.session.completed':
                    $this->handleCheckoutCompleted($event->data->object);
                    break;

                case 'payment_intent.succeeded':
                    $this->handlePaymentSucceeded($event->data->object);
                    break;

                case 'payment_intent.payment_failed':
                    $this->handlePaymentFailed($event->data->object);
                    break;

                default:
                    Log::info('Unhandled Stripe event type: ' . $event->type);
            }

            return response()->json(['success' => true]);
        } catch (\UnexpectedValueException $e) {
            Log::error('Invalid Stripe webhook signature: ' . $e->getMessage());
            return response()->json(['error' => 'Invalid signature'], 400);
        } catch (\Exception $e) {
            Log::error('Error processing Stripe webhook: ' . $e->getMessage());
            return response()->json(['error' => 'Webhook error'], 500);
        }
    }

    /**
     * Handle checkout session completed event.
     */
    private function handleCheckoutCompleted($session)
    {
        $payment = Payment::where('stripe_session_id', $session->id)->first();

        if (!$payment) {
            Log::warning('Payment not found for session: ' . $session->id);
            return;
        }

        $payment->update([
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        // Update deal stage to won
        $deal = $payment->deal;
        $deal->update([
            'stage' => 'won',
            'closed_at' => now(),
        ]);

        // Update lead status to converted
        $deal->lead->update(['status' => 'converted']);

        // Log activities
        ActivityLog::log($payment, 'paid', 'Payment successfully completed');
        ActivityLog::log($deal, 'won', 'Deal marked as won after payment');
        ActivityLog::log($deal->lead, 'converted', 'Lead converted to customer');

        // Sync to HubSpot
        SyncDealToHubSpot::dispatch($deal);

        // TODO: Send thank you email
        // SendThankYouEmail::dispatch($deal->lead);

        Log::info("Payment completed for deal {$deal->id}");
    }

    /**
     * Handle payment intent succeeded event.
     */
    private function handlePaymentSucceeded($paymentIntent)
    {
        Log::info('Payment succeeded: ' . $paymentIntent->id);
        // Additional logic if needed
    }

    /**
     * Handle payment intent failed event.
     */
    private function handlePaymentFailed($paymentIntent)
    {
        Log::warning('Payment failed: ' . $paymentIntent->id);
        
        // Find payment by metadata or session if available
        // Mark payment as failed
        // Send notification to sales team
    }
}
