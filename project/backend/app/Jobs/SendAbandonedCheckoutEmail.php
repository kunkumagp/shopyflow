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

class SendAbandonedCheckoutEmail implements ShouldQueue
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
            // Check if payment was completed in the meantime
            $deal = $this->lead->deal;
            if (!$deal || $deal->isWon()) {
                Log::info("Skipping abandoned checkout email for lead {$this->lead->id} - deal completed");
                return;
            }

            Log::info("Sending abandoned checkout email to {$this->lead->email}");

            // Get the latest deal for this lead
            $deal = $this->lead->deals()->latest()->first();

            // Send abandoned checkout email using Mailable class
            Mail::to($this->lead->email)->send(new \App\Mail\AbandonedCheckoutMail($this->lead, $deal));

            // Create email log
            EmailLog::create([
                'lead_id' => $this->lead->id,
                'type' => 'abandoned_checkout',
                'opened' => false,
                'sent_at' => now(),
            ]);

            Log::info("Abandoned checkout email sent to lead {$this->lead->id}");
        } catch (\Exception $e) {
            Log::error("Failed to send abandoned checkout email to lead {$this->lead->id}: " . $e->getMessage());
            throw $e;
        }
    }
}
