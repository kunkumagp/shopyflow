<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Lead;
use App\Models\Deal;
use App\Models\Payment;
use App\Models\EmailLog;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create admin user
        $user = User::create([
            'name' => 'Admin User',
            'email' => 'admin@shopyflow.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
        ]);

        echo "✅ Admin user created: admin@shopyflow.com / password\n";

        // Create demo leads
        $leads = [];
        
        // New leads
        for ($i = 0; $i < 5; $i++) {
            $leads[] = Lead::factory()->new()->create();
        }
        
        // Contacted leads
        for ($i = 0; $i < 3; $i++) {
            $leads[] = Lead::factory()->create(['status' => 'contacted']);
        }
        
        // Qualified leads
        for ($i = 0; $i < 2; $i++) {
            $leads[] = Lead::factory()->create(['status' => 'qualified']);
        }
        
        // Converted leads
        for ($i = 0; $i < 4; $i++) {
            $leads[] = Lead::factory()->converted()->create();
        }
        
        // Lost leads
        for ($i = 0; $i < 2; $i++) {
            $leads[] = Lead::factory()->lost()->create();
        }

        echo "✅ Created " . count($leads) . " demo leads\n";

        // Create deals for converted leads
        $convertedLeads = Lead::where('status', 'converted')->get();
        $dealCount = 0;
        
        foreach ($convertedLeads as $lead) {
            $deal = Deal::factory()->won()->create([
                'lead_id' => $lead->id,
            ]);
            
            // Create payment for won deals
            Payment::create([
                'deal_id' => $deal->id,
                'lead_id' => $lead->id,
                'amount' => $deal->value,
                'stripe_payment_intent' => 'pi_demo_' . uniqid(),
                'stripe_status' => 'succeeded',
                'paid_at' => now(),
            ]);
            
            $dealCount++;
        }

        // Create some open deals
        $openLeads = Lead::whereIn('status', ['qualified', 'contacted'])->take(3)->get();
        foreach ($openLeads as $lead) {
            Deal::factory()->create([
                'lead_id' => $lead->id,
                'stage' => 'open',
            ]);
            $dealCount++;
        }

        echo "✅ Created {$dealCount} demo deals and payments\n";

        // Create email logs
        $emailCount = 0;
        foreach ($leads as $lead) {
            // Welcome email for all
            EmailLog::factory()->opened()->create([
                'lead_id' => $lead->id,
                'type' => 'welcome',
            ]);
            $emailCount++;
            
            // Random additional emails
            if (rand(0, 1)) {
                EmailLog::factory()->create([
                    'lead_id' => $lead->id,
                    'type' => 'nurture_1',
                ]);
                $emailCount++;
            }
            
            if ($lead->status === 'converted') {
                EmailLog::factory()->opened()->create([
                    'lead_id' => $lead->id,
                    'type' => 'thank_you',
                ]);
                $emailCount++;
            }
        }

        echo "✅ Created {$emailCount} email logs\n";
        echo "\n🎉 Database seeding completed successfully!\n";
        echo "\nLogin credentials:\n";
        echo "Email: admin@shopyflow.com\n";
        echo "Password: password\n";
    }
}
