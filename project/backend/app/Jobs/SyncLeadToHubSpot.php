<?php

namespace App\Jobs;

use App\Models\Lead;
use App\Models\ActivityLog;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SyncLeadToHubSpot implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $lead;

    /**
     * Create a new job instance.
     */
    public function __construct(Lead $lead)
    {
        $this->lead = $lead;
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

            // Check if contact already exists in HubSpot
            if ($this->lead->hubspot_contact_id) {
                $this->updateContact($accessToken);
            } else {
                $this->createContact($accessToken);
            }

            Log::info("Lead {$this->lead->id} synced to HubSpot successfully");
        } catch (\Exception $e) {
            Log::error("Failed to sync lead {$this->lead->id} to HubSpot: " . $e->getMessage());
            throw $e; // Re-throw to trigger retry
        }
    }

    /**
     * Create new contact in HubSpot.
     */
    private function createContact(string $accessToken): void
    {
        $response = Http::withToken($accessToken)
            ->post('https://api.hubapi.com/crm/v3/objects/contacts', [
                'properties' => [
                    'email' => $this->lead->email,
                    'firstname' => $this->getFirstName($this->lead->name),
                    'lastname' => $this->getLastName($this->lead->name),
                    'phone' => $this->lead->phone,
                    'lifecyclestage' => $this->mapStatusToLifecycleStage($this->lead->status),
                    'lead_source' => $this->lead->source,
                ],
            ]);

        if ($response->successful()) {
            $contactId = $response->json('id');
            $this->lead->update(['hubspot_contact_id' => $contactId]);
            ActivityLog::log($this->lead, 'synced_to_hubspot', "Contact created in HubSpot with ID: {$contactId}");
        } else {
            Log::error('HubSpot API error: ' . $response->body());
            throw new \Exception('Failed to create contact in HubSpot');
        }
    }

    /**
     * Update existing contact in HubSpot.
     */
    private function updateContact(string $accessToken): void
    {
        $response = Http::withToken($accessToken)
            ->patch("https://api.hubapi.com/crm/v3/objects/contacts/{$this->lead->hubspot_contact_id}", [
                'properties' => [
                    'email' => $this->lead->email,
                    'firstname' => $this->getFirstName($this->lead->name),
                    'lastname' => $this->getLastName($this->lead->name),
                    'phone' => $this->lead->phone,
                    'lifecyclestage' => $this->mapStatusToLifecycleStage($this->lead->status),
                    'lead_source' => $this->lead->source,
                ],
            ]);

        if ($response->successful()) {
            ActivityLog::log($this->lead, 'synced_to_hubspot', 'Contact updated in HubSpot');
        } else {
            Log::error('HubSpot API error: ' . $response->body());
            throw new \Exception('Failed to update contact in HubSpot');
        }
    }

    /**
     * Map Lead status to HubSpot lifecycle stage.
     */
    private function mapStatusToLifecycleStage(string $status): string
    {
        $mapping = [
            'new' => 'lead',
            'contacted' => 'marketingqualifiedlead',
            'qualified' => 'salesqualifiedlead',
            'converted' => 'customer',
            'lost' => 'other',
        ];

        return $mapping[$status] ?? 'lead';
    }

    /**
     * Extract first name from full name.
     */
    private function getFirstName(string $fullName): string
    {
        $parts = explode(' ', $fullName, 2);
        return $parts[0] ?? '';
    }

    /**
     * Extract last name from full name.
     */
    private function getLastName(string $fullName): string
    {
        $parts = explode(' ', $fullName, 2);
        return $parts[1] ?? '';
    }
}
