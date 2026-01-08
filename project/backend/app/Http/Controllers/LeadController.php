<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Models\Deal;
use App\Models\ActivityLog;
use App\Http\Requests\StoreLeadRequest;
use App\Http\Requests\UpdateLeadRequest;
use App\Jobs\SyncLeadToHubSpot;
use App\Jobs\SendWelcomeEmail;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class LeadController extends Controller
{
    /**
     * Display a listing of leads.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Lead::query()->with(['deal', 'emailLogs']);

            // Filter by status
            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            // Filter by source
            if ($request->has('source')) {
                $query->where('source', $request->source);
            }

            // Search by name or email
            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
                });
            }

            // Sort
            $sortBy = $request->get('sort_by', 'created_at');
            $sortOrder = $request->get('sort_order', 'desc');
            $query->orderBy($sortBy, $sortOrder);

            // Paginate
            $perPage = $request->get('per_page', 15);
            $leads = $query->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $leads,
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching leads: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch leads.',
            ], 500);
        }
    }

    /**
     * Store a newly created lead.
     */
    public function store(StoreLeadRequest $request): JsonResponse
    {
        DB::beginTransaction();

        try {
            // Create lead
            $lead = Lead::create([
                'name' => $request->name,
                'email' => $request->email,
                'phone' => $request->phone,
                'source' => $request->source ?? 'website',
                'status' => 'new',
            ]);

            // Create associated deal
            $deal = Deal::create([
                'lead_id' => $lead->id,
                'stage' => 'new',
                'value' => 0,
            ]);

            // Log activity
            ActivityLog::log($lead, 'created', "Lead created from {$lead->source}");

            // Dispatch async jobs
            SyncLeadToHubSpot::dispatch($lead);
            SendWelcomeEmail::dispatch($lead);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Lead created successfully.',
                'data' => $lead->load('deal'),
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error creating lead: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to create lead.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Display the specified lead.
     */
    public function show(Lead $lead): JsonResponse
    {
        try {
            $lead->load(['deal.payments', 'emailLogs', 'activityLogs']);

            return response()->json([
                'success' => true,
                'data' => $lead,
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching lead: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch lead.',
            ], 500);
        }
    }

    /**
     * Update the specified lead.
     */
    public function update(UpdateLeadRequest $request, Lead $lead): JsonResponse
    {
        DB::beginTransaction();

        try {
            $oldStatus = $lead->status;
            $lead->update($request->validated());

            // Log status change
            if ($request->has('status') && $oldStatus !== $lead->status) {
                ActivityLog::log($lead, 'status_changed', "Status changed from {$oldStatus} to {$lead->status}");
                
                // Sync status change to HubSpot
                SyncLeadToHubSpot::dispatch($lead);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Lead updated successfully.',
                'data' => $lead->load('deal'),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error updating lead: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to update lead.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Mark lead as lost and trigger re-engagement workflow.
     */
    public function markAsLost(Request $request, Lead $lead): JsonResponse
    {
        $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        DB::beginTransaction();

        try {
            $lead->update(['status' => 'lost']);

            // Update associated deal
            if ($lead->deal) {
                $lead->deal->update(['stage' => 'lost']);
            }

            // Log activity
            $reason = $request->reason ?? 'No reason provided';
            ActivityLog::log($lead, 'marked_lost', "Lead marked as lost. Reason: {$reason}");

            // Sync to HubSpot
            SyncLeadToHubSpot::dispatch($lead);

            // TODO: Dispatch re-engagement workflow job
            // SendReEngagementEmail::dispatch($lead)->delay(now()->addDays(7));

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Lead marked as lost.',
                'data' => $lead->load('deal'),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error marking lead as lost: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to mark lead as lost.',
            ], 500);
        }
    }

    /**
     * Delete the specified lead (soft delete).
     */
    public function destroy(Lead $lead): JsonResponse
    {
        try {
            ActivityLog::log($lead, 'deleted', 'Lead deleted');
            $lead->delete();

            return response()->json([
                'success' => true,
                'message' => 'Lead deleted successfully.',
            ]);
        } catch (\Exception $e) {
            Log::error('Error deleting lead: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete lead.',
            ], 500);
        }
    }
}
