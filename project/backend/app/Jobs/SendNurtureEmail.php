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

class SendNurtureEmail implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $lead;
    public $sequenceNumber;

    /**
     * Create a new job instance.
     */
    public function __construct(Lead $lead, int $sequenceNumber = 1)
    {
        $this->lead = $lead;
        $this->sequenceNumber = $sequenceNumber;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            // Check if lead has been converted or lost
            if ($this->lead->isConverted() || $this->lead->isLost()) {
                Log::info("Skipping nurture email for lead {$this->lead->id} - status: {$this->lead->status}");
                return;
            }

            Log::info("Sending nurture email #{$this->sequenceNumber} to {$this->lead->email}");

            // Send nurture email using Mailable class
            Mail::to($this->lead->email)->send(new \App\Mail\NurtureMail($this->lead, $this->sequenceNumber));

            // Create email log
            EmailLog::create([
                'lead_id' => $this->lead->id,
                'type' => "nurture_{$this->sequenceNumber}",
                'opened' => false,
                'sent_at' => now(),
            ]);

            // Schedule next nurture email if needed (max 5 in sequence)
            if ($this->sequenceNumber < 5) {
                SendNurtureEmail::dispatch($this->lead, $this->sequenceNumber + 1)
                    ->delay(now()->addDays(3));
            }

            Log::info("Nurture email #{$this->sequenceNumber} sent to lead {$this->lead->id}");
        } catch (\Exception $e) {
            Log::error("Failed to send nurture email to lead {$this->lead->id}: " . $e->getMessage());
            throw $e;
        }
    }
}
