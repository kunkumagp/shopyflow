<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Models\Deal;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class HubSpotWebhookController extends Controller
{
    /**
     * Handle HubSpot webhook events.
     */
    public function handle(Request $request)
    {
        try {
            // Verify HubSpot signature (optional but recommended)
            // $this->verifySignature($request);

            $events = $request->all();

            foreach ($events as $event) {
                $this->processEvent($event);
            }

            return response()->json(['success' => true]);
        } catch (\Exception $e) {
            Log::error('Error processing HubSpot webhook: ' . $e->getMessage());
            return response()->json(['error' => 'Webhook processing failed'], 500);
        }
    }

    /**
     * Process individual HubSpot event.
     */
    private function processEvent(array $event)
    {
        $subscriptionType = $event['subscriptionType'] ?? null;
        $objectId = $event['objectId'] ?? null;

        Log::info("Processing HubSpot event: {$subscriptionType} for object {$objectId}");

        switch ($subscriptionType) {
            case 'contact.propertyChange':
                $this->handleContactPropertyChange($event);
                break;

            case 'deal.propertyChange':
                $this->handleDealPropertyChange($event);
                break;

            case 'contact.creation':
                $this->handleContactCreation($event);
                break;

            case 'deal.creation':
                $this->handleDealCreation($event);
                break;

            case 'contact.deletion':
                $this->handleContactDeletion($event);
                break;

            default:
                Log::info("Unhandled HubSpot event type: {$subscriptionType}");
        }
    }

    /**
     * Handle contact property change.
     */
    private function handleContactPropertyChange(array $event)
    {
        $hubspotContactId = $event['objectId'];
        $propertyName = $event['propertyName'] ?? null;
        $propertyValue = $event['propertyValue'] ?? null;

        $lead = Lead::where('hubspot_contact_id', $hubspotContactId)->first();

        if (!$lead) {
            Log::warning("Lead not found for HubSpot contact: {$hubspotContactId}");
            return;
        }

        // Map HubSpot properties to Lead fields
        $updateData = [];
        switch ($propertyName) {
            case 'email':
                $updateData['email'] = $propertyValue;
                break;
            case 'phone':
            case 'mobilephone':
                $updateData['phone'] = $propertyValue;
                break;
            case 'lifecyclestage':
                $updateData['status'] = $this->mapLifecycleStage($propertyValue);
                break;
        }

        if (!empty($updateData)) {
            $lead->update($updateData);
            ActivityLog::log($lead, 'updated_from_hubspot', "Property {$propertyName} updated from HubSpot");
        }
    }

    /**
     * Handle deal property change.
     */
    private function handleDealPropertyChange(array $event)
    {
        $hubspotDealId = $event['objectId'];
        $propertyName = $event['propertyName'] ?? null;
        $propertyValue = $event['propertyValue'] ?? null;

        $deal = Deal::where('hubspot_deal_id', $hubspotDealId)->first();

        if (!$deal) {
            Log::warning("Deal not found for HubSpot deal: {$hubspotDealId}");
            return;
        }

        // Map HubSpot properties to Deal fields
        $updateData = [];
        switch ($propertyName) {
            case 'dealstage':
                $updateData['stage'] = $this->mapDealStage($propertyValue);
                break;
            case 'amount':
                $updateData['value'] = $propertyValue;
                break;
        }

        if (!empty($updateData)) {
            $deal->update($updateData);
            ActivityLog::log($deal, 'updated_from_hubspot', "Property {$propertyName} updated from HubSpot");
        }
    }

    /**
     * Handle contact creation.
     */
    private function handleContactCreation(array $event)
    {
        Log::info("New contact created in HubSpot: {$event['objectId']}");
        // Handle if needed - usually our app creates contacts, not the other way
    }

    /**
     * Handle deal creation.
     */
    private function handleDealCreation(array $event)
    {
        Log::info("New deal created in HubSpot: {$event['objectId']}");
        // Handle if needed
    }

    /**
     * Handle contact deletion.
     */
    private function handleContactDeletion(array $event)
    {
        $hubspotContactId = $event['objectId'];
        $lead = Lead::where('hubspot_contact_id', $hubspotContactId)->first();

        if ($lead) {
            ActivityLog::log($lead, 'deleted_from_hubspot', 'Contact deleted from HubSpot');
            // Optionally soft delete the lead or just log
        }
    }

    /**
     * Map HubSpot lifecycle stage to Lead status.
     */
    private function mapLifecycleStage(string $stage): string
    {
        $mapping = [
            'subscriber' => 'new',
            'lead' => 'contacted',
            'marketingqualifiedlead' => 'qualified',
            'salesqualifiedlead' => 'qualified',
            'opportunity' => 'qualified',
            'customer' => 'converted',
            'evangelist' => 'converted',
            'other' => 'lost',
        ];

        return $mapping[strtolower($stage)] ?? 'new';
    }

    /**
     * Map HubSpot deal stage to Deal stage.
     */
    private function mapDealStage(string $stage): string
    {
        $mapping = [
            'appointmentscheduled' => 'new',
            'qualifiedtobuy' => 'proposal',
            'presentationscheduled' => 'proposal',
            'decisionmakerboughtin' => 'negotiation',
            'contractsent' => 'negotiation',
            'closedwon' => 'won',
            'closedlost' => 'lost',
        ];

        return $mapping[strtolower($stage)] ?? 'new';
    }

    /**
     * Verify HubSpot webhook signature.
     */
    private function verifySignature(Request $request)
    {
        $signature = $request->header('X-HubSpot-Signature');
        $requestBody = $request->getContent();
        $clientSecret = config('services.hubspot.client_secret');

        if (!$signature || !$clientSecret) {
            return;
        }

        $expectedSignature = hash_hmac('sha256', $requestBody, $clientSecret);

        if (!hash_equals($expectedSignature, $signature)) {
            throw new \Exception('Invalid HubSpot signature');
        }
    }

    /**
     * Log HubSpot webhook event for debugging.
     */
    public function logEvent(Request $request): JsonResponse
    {
        try {
            $data = $request->all();
            
            Log::info('HubSpot Webhook Event:', $data);

            return response()->json([
                'success' => true,
                'message' => 'Event logged successfully.',
            ]);
        } catch (\Exception $e) {
            Log::error('Error logging HubSpot event: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to log event.',
            ], 500);
        }
    }
}
