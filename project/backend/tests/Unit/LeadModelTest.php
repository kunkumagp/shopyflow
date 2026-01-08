<?php

namespace Tests\Unit;

use Tests\TestCase;
use App\Models\Lead;
use App\Models\Deal;
use App\Models\EmailLog;
use Illuminate\Foundation\Testing\RefreshDatabase;

class LeadModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_lead_has_deals_relationship()
    {
        $lead = Lead::factory()->create();
        $deal = Deal::factory()->create(['lead_id' => $lead->id]);

        $this->assertTrue($lead->deals->contains($deal));
    }

    public function test_lead_has_email_logs_relationship()
    {
        $lead = Lead::factory()->create();
        $emailLog = EmailLog::factory()->create(['lead_id' => $lead->id]);

        $this->assertTrue($lead->emailLogs->contains($emailLog));
    }

    public function test_lead_has_deal_helper_method()
    {
        $lead = Lead::factory()->create();
        $deal = Deal::factory()->create(['lead_id' => $lead->id]);

        $this->assertTrue($lead->hasDeal());
        $this->assertEquals($deal->id, $lead->deal->id);
    }

    public function test_lead_is_new_helper()
    {
        $lead = Lead::factory()->create(['status' => 'new']);
        $this->assertTrue($lead->isNew());
    }

    public function test_lead_is_converted_helper()
    {
        $lead = Lead::factory()->create(['status' => 'converted']);
        $this->assertTrue($lead->isConverted());
    }

    public function test_lead_is_lost_helper()
    {
        $lead = Lead::factory()->create(['status' => 'lost']);
        $this->assertTrue($lead->isLost());
    }

    public function test_lead_soft_deletes()
    {
        $lead = Lead::factory()->create();
        $leadId = $lead->id;

        $lead->delete();

        $this->assertSoftDeleted('leads', ['id' => $leadId]);
        $this->assertNotNull(Lead::withTrashed()->find($leadId)->deleted_at);
    }

    public function test_lead_casts_attributes_correctly()
    {
        $lead = Lead::factory()->create([
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->assertInstanceOf(\Illuminate\Support\Carbon::class, $lead->created_at);
        $this->assertInstanceOf(\Illuminate\Support\Carbon::class, $lead->updated_at);
    }

    public function test_lead_fillable_attributes()
    {
        $lead = Lead::create([
            'name' => 'Test Lead',
            'email' => 'test@example.com',
            'phone' => '+1234567890',
            'source' => 'website',
            'status' => 'new',
            'hubspot_contact_id' => '12345',
        ]);

        $this->assertEquals('Test Lead', $lead->name);
        $this->assertEquals('test@example.com', $lead->email);
        $this->assertEquals('+1234567890', $lead->phone);
        $this->assertEquals('website', $lead->source);
        $this->assertEquals('new', $lead->status);
        $this->assertEquals('12345', $lead->hubspot_contact_id);
    }
}
