<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * HubSpot API Service
 * Handles all interactions with HubSpot API
 */
class HubSpotService
{
    protected $accessToken;
    protected $baseUrl = 'https://api.hubapi.com';

    public function __construct()
    {
        $this->accessToken = config('services.hubspot.access_token');
    }

    /**
     * Create a new contact in HubSpot
     */
    public function createContact(array $data)
    {
        try {
            $response = Http::withToken($this->accessToken)
                ->post("{$this->baseUrl}/crm/v3/objects/contacts", [
                    'properties' => $data,
                ]);

            if ($response->successful()) {
                return [
                    'success' => true,
                    'data' => $response->json(),
                ];
            }

            Log::error('HubSpot API Error (Create Contact)', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return [
                'success' => false,
                'error' => $response->json('message') ?? 'Failed to create contact',
            ];
        } catch (\Exception $e) {
            Log::error('HubSpot Create Contact Exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Update an existing contact in HubSpot
     */
    public function updateContact(string $contactId, array $data)
    {
        try {
            $response = Http::withToken($this->accessToken)
                ->patch("{$this->baseUrl}/crm/v3/objects/contacts/{$contactId}", [
                    'properties' => $data,
                ]);

            if ($response->successful()) {
                return [
                    'success' => true,
                    'data' => $response->json(),
                ];
            }

            Log::error('HubSpot API Error (Update Contact)', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return [
                'success' => false,
                'error' => $response->json('message') ?? 'Failed to update contact',
            ];
        } catch (\Exception $e) {
            Log::error('HubSpot Update Contact Exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Get a contact from HubSpot
     */
    public function getContact(string $contactId)
    {
        try {
            $response = Http::withToken($this->accessToken)
                ->get("{$this->baseUrl}/crm/v3/objects/contacts/{$contactId}");

            if ($response->successful()) {
                return [
                    'success' => true,
                    'data' => $response->json(),
                ];
            }

            return [
                'success' => false,
                'error' => $response->json('message') ?? 'Contact not found',
            ];
        } catch (\Exception $e) {
            Log::error('HubSpot Get Contact Exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Create a deal in HubSpot
     */
    public function createDeal(array $data)
    {
        try {
            $response = Http::withToken($this->accessToken)
                ->post("{$this->baseUrl}/crm/v3/objects/deals", [
                    'properties' => $data,
                ]);

            if ($response->successful()) {
                return [
                    'success' => true,
                    'data' => $response->json(),
                ];
            }

            Log::error('HubSpot API Error (Create Deal)', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return [
                'success' => false,
                'error' => $response->json('message') ?? 'Failed to create deal',
            ];
        } catch (\Exception $e) {
            Log::error('HubSpot Create Deal Exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Update an existing deal in HubSpot
     */
    public function updateDeal(string $dealId, array $data)
    {
        try {
            $response = Http::withToken($this->accessToken)
                ->patch("{$this->baseUrl}/crm/v3/objects/deals/{$dealId}", [
                    'properties' => $data,
                ]);

            if ($response->successful()) {
                return [
                    'success' => true,
                    'data' => $response->json(),
                ];
            }

            Log::error('HubSpot API Error (Update Deal)', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return [
                'success' => false,
                'error' => $response->json('message') ?? 'Failed to update deal',
            ];
        } catch (\Exception $e) {
            Log::error('HubSpot Update Deal Exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Associate a deal with a contact
     */
    public function associateDealWithContact(string $dealId, string $contactId)
    {
        try {
            $response = Http::withToken($this->accessToken)
                ->put("{$this->baseUrl}/crm/v3/objects/deals/{$dealId}/associations/contacts/{$contactId}/3");

            if ($response->successful()) {
                return ['success' => true];
            }

            Log::error('HubSpot API Error (Associate Deal)', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return [
                'success' => false,
                'error' => 'Failed to associate deal with contact',
            ];
        } catch (\Exception $e) {
            Log::error('HubSpot Associate Deal Exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Trigger a workflow in HubSpot
     */
    public function triggerWorkflow(int $workflowId, string $contactEmail)
    {
        try {
            $response = Http::withToken($this->accessToken)
                ->post("{$this->baseUrl}/automation/v2/workflows/{$workflowId}/enrollments/contacts/{$contactEmail}");

            if ($response->successful()) {
                return ['success' => true];
            }

            Log::error('HubSpot API Error (Trigger Workflow)', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return [
                'success' => false,
                'error' => 'Failed to trigger workflow',
            ];
        } catch (\Exception $e) {
            Log::error('HubSpot Trigger Workflow Exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Send an email via HubSpot
     */
    public function sendEmail(array $emailData)
    {
        try {
            $response = Http::withToken($this->accessToken)
                ->post("{$this->baseUrl}/marketing/v3/emails/send", $emailData);

            if ($response->successful()) {
                return [
                    'success' => true,
                    'data' => $response->json(),
                ];
            }

            Log::error('HubSpot API Error (Send Email)', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return [
                'success' => false,
                'error' => 'Failed to send email',
            ];
        } catch (\Exception $e) {
            Log::error('HubSpot Send Email Exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Add a note to a contact
     */
    public function addNote(string $contactId, string $note)
    {
        try {
            $response = Http::withToken($this->accessToken)
                ->post("{$this->baseUrl}/crm/v3/objects/notes", [
                    'properties' => [
                        'hs_note_body' => $note,
                        'hs_timestamp' => now()->timestamp * 1000,
                    ],
                    'associations' => [
                        [
                            'to' => ['id' => $contactId],
                            'types' => [
                                [
                                    'associationCategory' => 'HUBSPOT_DEFINED',
                                    'associationTypeId' => 202,
                                ],
                            ],
                        ],
                    ],
                ]);

            if ($response->successful()) {
                return ['success' => true];
            }

            return ['success' => false, 'error' => 'Failed to add note'];
        } catch (\Exception $e) {
            Log::error('HubSpot Add Note Exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Get pipeline stages
     */
    public function getPipelineStages(string $pipelineId = 'default')
    {
        try {
            $response = Http::withToken($this->accessToken)
                ->get("{$this->baseUrl}/crm/v3/pipelines/deals/{$pipelineId}");

            if ($response->successful()) {
                return [
                    'success' => true,
                    'data' => $response->json(),
                ];
            }

            return ['success' => false, 'error' => 'Failed to get pipeline stages'];
        } catch (\Exception $e) {
            Log::error('HubSpot Get Pipeline Exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Search contacts by email
     */
    public function searchContactByEmail(string $email)
    {
        try {
            $response = Http::withToken($this->accessToken)
                ->post("{$this->baseUrl}/crm/v3/objects/contacts/search", [
                    'filterGroups' => [
                        [
                            'filters' => [
                                [
                                    'propertyName' => 'email',
                                    'operator' => 'EQ',
                                    'value' => $email,
                                ],
                            ],
                        ],
                    ],
                ]);

            if ($response->successful()) {
                $results = $response->json('results', []);
                return [
                    'success' => true,
                    'data' => $results[0] ?? null,
                ];
            }

            return ['success' => false, 'error' => 'Search failed'];
        } catch (\Exception $e) {
            Log::error('HubSpot Search Contact Exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Batch create or update contacts
     */
    public function batchUpsertContacts(array $contacts)
    {
        try {
            $response = Http::withToken($this->accessToken)
                ->post("{$this->baseUrl}/crm/v3/objects/contacts/batch/upsert", [
                    'inputs' => $contacts,
                ]);

            if ($response->successful()) {
                return [
                    'success' => true,
                    'data' => $response->json(),
                ];
            }

            return ['success' => false, 'error' => 'Batch upsert failed'];
        } catch (\Exception $e) {
            Log::error('HubSpot Batch Upsert Exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }
}
