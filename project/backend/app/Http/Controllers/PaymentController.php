<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Deal;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    /**
     * Get all payments with optional filters.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Payment::with(['deal.lead']);

            // Filter by status
            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            // Filter by deal
            if ($request->has('deal_id')) {
                $query->where('deal_id', $request->deal_id);
            }

            // Date range filter
            if ($request->has('start_date')) {
                $query->whereDate('created_at', '>=', $request->start_date);
            }
            if ($request->has('end_date')) {
                $query->whereDate('created_at', '<=', $request->end_date);
            }

            // Sort
            $sortBy = $request->get('sort_by', 'created_at');
            $sortOrder = $request->get('sort_order', 'desc');
            $query->orderBy($sortBy, $sortOrder);

            // Paginate
            $perPage = $request->get('per_page', 15);
            $payments = $query->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $payments,
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching payments: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch payments.',
            ], 500);
        }
    }

    /**
     * Get a specific payment.
     */
    public function show(Payment $payment): JsonResponse
    {
        try {
            $payment->load(['deal.lead', 'activityLogs']);

            return response()->json([
                'success' => true,
                'data' => $payment,
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching payment: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch payment.',
            ], 500);
        }
    }

    /**
     * Confirm payment success (called from frontend after Stripe redirect).
     */
    public function confirmSuccess(Request $request): JsonResponse
    {
        $request->validate([
            'session_id' => 'required|string',
        ]);

        try {
            $payment = Payment::where('stripe_session_id', $request->session_id)
                ->with(['deal.lead'])
                ->first();

            if (!$payment) {
                return response()->json([
                    'success' => false,
                    'message' => 'Payment not found.',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'payment' => $payment,
                    'deal' => $payment->deal,
                    'lead' => $payment->deal->lead,
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error confirming payment: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to confirm payment.',
            ], 500);
        }
    }

    /**
     * Get payment statistics.
     */
    public function statistics(Request $request): JsonResponse
    {
        try {
            $startDate = $request->get('start_date', now()->subDays(30));
            $endDate = $request->get('end_date', now());

            $stats = [
                'total_payments' => Payment::whereBetween('created_at', [$startDate, $endDate])->count(),
                'total_paid' => Payment::paid()->whereBetween('paid_at', [$startDate, $endDate])->sum('amount'),
                'total_pending' => Payment::pending()->whereBetween('created_at', [$startDate, $endDate])->sum('amount'),
                'total_failed' => Payment::where('status', 'failed')->whereBetween('created_at', [$startDate, $endDate])->count(),
                'average_payment' => Payment::paid()->whereBetween('paid_at', [$startDate, $endDate])->avg('amount'),
                'conversion_rate' => $this->calculateConversionRate($startDate, $endDate),
            ];

            return response()->json([
                'success' => true,
                'data' => $stats,
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching payment statistics: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch statistics.',
            ], 500);
        }
    }

    /**
     * Calculate payment conversion rate.
     */
    private function calculateConversionRate($startDate, $endDate): float
    {
        $totalDeals = Deal::whereBetween('created_at', [$startDate, $endDate])->count();
        $paidDeals = Deal::whereHas('payments', function ($query) {
            $query->where('status', 'paid');
        })->whereBetween('created_at', [$startDate, $endDate])->count();

        if ($totalDeals === 0) {
            return 0;
        }

        return round(($paidDeals / $totalDeals) * 100, 2);
    }
}
