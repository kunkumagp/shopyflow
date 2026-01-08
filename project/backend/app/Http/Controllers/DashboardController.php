<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Models\Deal;
use App\Models\Payment;
use App\Models\StatsDaily;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DashboardController extends Controller
{
    /**
     * Get dashboard statistics and data.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $startDate = $request->get('start_date', now()->subDays(30));
            $endDate = $request->get('end_date', now());

            $data = [
                'overview' => $this->getOverviewStats($startDate, $endDate),
                'leads_by_status' => $this->getLeadsByStatus(),
                'deals_by_stage' => $this->getDealsByStage(),
                'revenue_trend' => $this->getRevenueTrend($startDate, $endDate),
                'conversion_funnel' => $this->getConversionFunnel(),
                'recent_activities' => $this->getRecentActivities(),
                'top_sources' => $this->getTopLeadSources(),
            ];

            return response()->json([
                'success' => true,
                'data' => $data,
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching dashboard data: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch dashboard data.',
            ], 500);
        }
    }

    /**
     * Get overview statistics.
     */
    private function getOverviewStats($startDate, $endDate): array
    {
        return [
            'total_leads' => Lead::whereBetween('created_at', [$startDate, $endDate])->count(),
            'new_leads' => Lead::where('status', 'new')->whereBetween('created_at', [$startDate, $endDate])->count(),
            'qualified_leads' => Lead::where('status', 'qualified')->count(),
            'converted_leads' => Lead::where('status', 'converted')->whereBetween('updated_at', [$startDate, $endDate])->count(),
            'total_deals' => Deal::whereBetween('created_at', [$startDate, $endDate])->count(),
            'won_deals' => Deal::where('stage', 'won')->whereBetween('closed_at', [$startDate, $endDate])->count(),
            'total_revenue' => Payment::paid()->whereBetween('paid_at', [$startDate, $endDate])->sum('amount'),
            'average_deal_value' => Deal::where('stage', 'won')->whereBetween('closed_at', [$startDate, $endDate])->avg('value'),
            'conversion_rate' => $this->calculateConversionRate($startDate, $endDate),
        ];
    }

    /**
     * Get leads grouped by status.
     */
    private function getLeadsByStatus(): array
    {
        return Lead::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get()
            ->mapWithKeys(function ($item) {
                return [$item->status => $item->count];
            })
            ->toArray();
    }

    /**
     * Get deals grouped by stage.
     */
    private function getDealsByStage(): array
    {
        return Deal::select('stage', DB::raw('count(*) as count'), DB::raw('sum(value) as total_value'))
            ->groupBy('stage')
            ->get()
            ->map(function ($item) {
                return [
                    'stage' => $item->stage,
                    'count' => $item->count,
                    'total_value' => (float) $item->total_value,
                ];
            })
            ->toArray();
    }

    /**
     * Get revenue trend over time.
     */
    private function getRevenueTrend($startDate, $endDate): array
    {
        return Payment::paid()
            ->whereBetween('paid_at', [$startDate, $endDate])
            ->select(
                DB::raw('DATE(paid_at) as date'),
                DB::raw('SUM(amount) as revenue'),
                DB::raw('COUNT(*) as count')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(function ($item) {
                return [
                    'date' => $item->date,
                    'revenue' => (float) $item->revenue,
                    'count' => $item->count,
                ];
            })
            ->toArray();
    }

    /**
     * Get conversion funnel data.
     */
    private function getConversionFunnel(): array
    {
        $totalLeads = Lead::count();
        $contactedLeads = Lead::whereIn('status', ['contacted', 'qualified', 'converted'])->count();
        $qualifiedLeads = Lead::whereIn('status', ['qualified', 'converted'])->count();
        $dealsCreated = Deal::count();
        $wonDeals = Deal::where('stage', 'won')->count();

        return [
            [
                'stage' => 'Total Leads',
                'count' => $totalLeads,
                'percentage' => 100,
            ],
            [
                'stage' => 'Contacted',
                'count' => $contactedLeads,
                'percentage' => $totalLeads > 0 ? round(($contactedLeads / $totalLeads) * 100, 1) : 0,
            ],
            [
                'stage' => 'Qualified',
                'count' => $qualifiedLeads,
                'percentage' => $totalLeads > 0 ? round(($qualifiedLeads / $totalLeads) * 100, 1) : 0,
            ],
            [
                'stage' => 'Deals Created',
                'count' => $dealsCreated,
                'percentage' => $totalLeads > 0 ? round(($dealsCreated / $totalLeads) * 100, 1) : 0,
            ],
            [
                'stage' => 'Won',
                'count' => $wonDeals,
                'percentage' => $totalLeads > 0 ? round(($wonDeals / $totalLeads) * 100, 1) : 0,
            ],
        ];
    }

    /**
     * Get recent activities.
     */
    private function getRecentActivities(): array
    {
        return DB::table('activity_logs')
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'model_type' => class_basename($log->model_type),
                    'model_id' => $log->model_id,
                    'action' => $log->action,
                    'message' => $log->message,
                    'created_at' => $log->created_at,
                ];
            })
            ->toArray();
    }

    /**
     * Get top lead sources.
     */
    private function getTopLeadSources(): array
    {
        return Lead::select('source', DB::raw('count(*) as count'))
            ->whereNotNull('source')
            ->groupBy('source')
            ->orderBy('count', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($item) {
                return [
                    'source' => $item->source,
                    'count' => $item->count,
                ];
            })
            ->toArray();
    }

    /**
     * Calculate overall conversion rate.
     */
    private function calculateConversionRate($startDate, $endDate): float
    {
        $totalLeads = Lead::whereBetween('created_at', [$startDate, $endDate])->count();
        $convertedLeads = Lead::where('status', 'converted')
            ->whereBetween('updated_at', [$startDate, $endDate])
            ->count();

        if ($totalLeads === 0) {
            return 0;
        }

        return round(($convertedLeads / $totalLeads) * 100, 2);
    }
}
