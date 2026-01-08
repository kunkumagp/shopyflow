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

class SendReEngagementEmail implements ShouldQueue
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
            // Only send if lead is still lost
            if (!$this->lead->isLost()) {
                Log::info("Skipping re-engagement email for lead {$this->lead->id} - status changed");
                return;
            }

            Log::info("Sending re-engagement email to {$this->lead->email}");

            // Send re-engagement email using Mailable class
            Mail::to($this->lead->email)->send(new \App\Mail\ReEngagementMail($this->lead));

            // Create email log
            EmailLog::create([
                'lead_id' => $this->lead->id,
                'type' => 're_engagement',
                'opened' => false,
                'sent_at' => now(),
            ]);

            Log::info("Re-engagement email sent to lead {$this->lead->id}");
        } catch (\Exception $e) {
            Log::error("Failed to send re-engagement email to lead {$this->lead->id}: " . $e->getMessage());
            throw $e;
        }
    }
}
