<?php

namespace App\Jobs;

use App\Models\Deal;
use App\Models\ActivityLog;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SyncDealToHubSpot implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $deal;

    /**
     * Create a new job instance.
     */
    public function __construct(Deal $deal)
    {
        $this->deal = $deal;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            $accessToken = config('services.hubspot.access_token');
            
            if (!$accessToken) {
                Log::warning('HubSpot access token not configured');
                return;
            }

            // Ensure lead is synced to HubSpot first
            if (!$this->deal->lead->hubspot_contact_id) {
                Log::warning("Cannot sync deal {$this->deal->id} - lead not synced to HubSpot");
                return;
            }

            // Check if deal already exists in HubSpot
            if ($this->deal->hubspot_deal_id) {
                $this->updateDeal($accessToken);
            } else {
                $this->createDeal($accessToken);
            }

            Log::info("Deal {$this->deal->id} synced to HubSpot successfully");
        } catch (\Exception $e) {
            Log::error("Failed to sync deal {$this->deal->id} to HubSpot: " . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Create new deal in HubSpot.
     */
    private function createDeal(string $accessToken): void
    {
        $response = Http::withToken($accessToken)
            ->post('https://api.hubapi.com/crm/v3/objects/deals', [
                'properties' => [
                    'dealname' => "Deal for {$this->deal->lead->name}",
                    'amount' => $this->deal->value,
                    'dealstage' => $this->mapStageToDealStage($this->deal->stage),
                    'pipeline' => 'default',
                    'closedate' => $this->deal->closed_at ? $this->deal->closed_at->timestamp * 1000 : null,
                ],
            ]);

        if ($response->successful()) {
            $dealId = $response->json('id');
            $this->deal->update(['hubspot_deal_id' => $dealId]);
            
            // Associate deal with contact
            $this->associateDealWithContact($accessToken, $dealId);
            
            ActivityLog::log($this->deal, 'synced_to_hubspot', "Deal created in HubSpot with ID: {$dealId}");
        } else {
            Log::error('HubSpot API error: ' . $response->body());
            throw new \Exception('Failed to create deal in HubSpot');
        }
    }

    /**
     * Update existing deal in HubSpot.
     */
    private function updateDeal(string $accessToken): void
    {
        $response = Http::withToken($accessToken)
            ->patch("https://api.hubapi.com/crm/v3/objects/deals/{$this->deal->hubspot_deal_id}", [
                'properties' => [
                    'amount' => $this->deal->value,
                    'dealstage' => $this->mapStageToDealStage($this->deal->stage),
                    'closedate' => $this->deal->closed_at ? $this->deal->closed_at->timestamp * 1000 : null,
                ],
            ]);

        if ($response->successful()) {
            ActivityLog::log($this->deal, 'synced_to_hubspot', 'Deal updated in HubSpot');
        } else {
            Log::error('HubSpot API error: ' . $response->body());
            throw new \Exception('Failed to update deal in HubSpot');
        }
    }

    /**
     * Associate deal with contact in HubSpot.
     */
    private function associateDealWithContact(string $accessToken, string $dealId): void
    {
        $contactId = $this->deal->lead->hubspot_contact_id;

        Http::withToken($accessToken)
            ->put("https://api.hubapi.com/crm/v3/objects/deals/{$dealId}/associations/contacts/{$contactId}/3");
    }

    /**
     * Map Deal stage to HubSpot deal stage.
     */
    private function mapStageToDealStage(string $stage): string
    {
        $mapping = [
            'new' => 'appointmentscheduled',
            'proposal' => 'presentationscheduled',
            'negotiation' => 'contractsent',
            'won' => 'closedwon',
            'lost' => 'closedlost',
        ];

        return $mapping[$stage] ?? 'appointmentscheduled';
    }
}
