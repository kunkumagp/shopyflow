<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Lead;
use Illuminate\Foundation\Testing\RefreshDatabase;

class LeadControllerTest extends TestCase
{
    use RefreshDatabase;

    protected $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
    }

    public function test_can_list_leads()
    {
        Lead::factory()->count(5)->create();

        $response = $this->actingAs($this->user)
            ->getJson('/api/leads');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'email', 'status', 'source']
                ]
            ]);
    }

    public function test_can_create_lead()
    {
        $leadData = [
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'phone' => '+1234567890',
            'source' => 'website',
            'status' => 'new',
        ];

        $response = $this->postJson('/api/leads', $leadData);

        $response->assertStatus(201)
            ->assertJsonFragment(['name' => 'John Doe']);

        $this->assertDatabaseHas('leads', ['email' => 'john@example.com']);
    }

    public function test_cannot_create_lead_with_invalid_email()
    {
        $leadData = [
            'name' => 'John Doe',
            'email' => 'invalid-email',
            'source' => 'website',
        ];

        $response = $this->postJson('/api/leads', $leadData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_can_update_lead()
    {
        $lead = Lead::factory()->create();

        $response = $this->actingAs($this->user)
            ->putJson("/api/leads/{$lead->id}", [
                'name' => 'Updated Name',
                'status' => 'contacted',
            ]);

        $response->assertStatus(200)
            ->assertJsonFragment(['name' => 'Updated Name']);

        $this->assertDatabaseHas('leads', [
            'id' => $lead->id,
            'name' => 'Updated Name',
            'status' => 'contacted',
        ]);
    }

    public function test_can_mark_lead_as_lost()
    {
        $lead = Lead::factory()->create(['status' => 'qualified']);

        $response = $this->actingAs($this->user)
            ->postJson("/api/leads/{$lead->id}/mark-as-lost");

        $response->assertStatus(200);

        $this->assertDatabaseHas('leads', [
            'id' => $lead->id,
            'status' => 'lost',
        ]);
    }

    public function test_can_delete_lead()
    {
        $lead = Lead::factory()->create();

        $response = $this->actingAs($this->user)
            ->deleteJson("/api/leads/{$lead->id}");

        $response->assertStatus(200);

        $this->assertSoftDeleted('leads', ['id' => $lead->id]);
    }

    public function test_can_search_leads()
    {
        Lead::factory()->create(['name' => 'John Smith', 'email' => 'john@example.com']);
        Lead::factory()->create(['name' => 'Jane Doe', 'email' => 'jane@example.com']);

        $response = $this->actingAs($this->user)
            ->getJson('/api/leads?search=John');

        $response->assertStatus(200)
            ->assertJsonFragment(['name' => 'John Smith'])
            ->assertJsonMissing(['name' => 'Jane Doe']);
    }

    public function test_can_filter_leads_by_status()
    {
        Lead::factory()->create(['status' => 'new']);
        Lead::factory()->create(['status' => 'converted']);

        $response = $this->actingAs($this->user)
            ->getJson('/api/leads?status=new');

        $response->assertStatus(200);
        
        $data = $response->json('data');
        $this->assertCount(1, $data);
        $this->assertEquals('new', $data[0]['status']);
    }
}
