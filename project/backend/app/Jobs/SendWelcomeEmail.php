<?php

namespace App\Jobs;

use App\Models\Lead;
use App\Models\EmailLog;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendWelcomeEmail implements ShouldQueue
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
            Log::info("Sending welcome email to {$this->lead->email}");

            // Send welcome email using Mailable class
            Mail::to($this->lead->email)->send(new \App\Mail\WelcomeMail($this->lead));

            // Create email log
            EmailLog::create([
                'lead_id' => $this->lead->id,
                'type' => 'welcome',
                'opened' => false,
                'sent_at' => now(),
            ]);

            Log::info("Welcome email sent to lead {$this->lead->id}");
        } catch (\Exception $e) {
            Log::error("Failed to send welcome email to lead {$this->lead->id}: " . $e->getMessage());
            throw $e;
        }
    }
}
