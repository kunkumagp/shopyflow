<?php

namespace App\Services;

use App\Models\Lead;
use App\Models\EmailLog;
use App\Jobs\SendNurtureEmail;
use Illuminate\Support\Facades\Log;

/**
 * Email Automation Service
 * Manages automated email workflows
 */
class EmailAutomationService
{
    /**
     * Start welcome email workflow
     */
    public function startWelcomeWorkflow(Lead $lead)
    {
        try {
            Log::info("Starting welcome workflow for lead {$lead->id}");

            // Welcome email is sent immediately via SendWelcomeEmail job
            // This is dispatched from LeadController when lead is created

            // Schedule first nurture email for 3 days later if no payment
            SendNurtureEmail::dispatch($lead, 1)->delay(now()->addDays(3));

            return true;
        } catch (\Exception $e) {
            Log::error("Failed to start welcome workflow: {$e->getMessage()}");
            return false;
        }
    }

    /**
     * Start nurture workflow (for leads that haven't converted)
     */
    public function startNurtureWorkflow(Lead $lead)
    {
        try {
            // Check if lead already has nurture emails
            $hasNurtureEmails = EmailLog::where('lead_id', $lead->id)
                ->where('type', 'like', 'nurture_%')
                ->exists();

            if ($hasNurtureEmails) {
                Log::info("Lead {$lead->id} already in nurture workflow");
                return false;
            }

            // Send nurture sequence: 5 emails, 3 days apart
            for ($i = 1; $i <= 5; $i++) {
                $delay = now()->addDays($i * 3);
                SendNurtureEmail::dispatch($lead, $i)->delay($delay);
            }

            Log::info("Nurture workflow started for lead {$lead->id}");
            return true;
        } catch (\Exception $e) {
            Log::error("Failed to start nurture workflow: {$e->getMessage()}");
            return false;
        }
    }

    /**
     * Stop nurture workflow (when lead converts or is lost)
     */
    public function stopNurtureWorkflow(Lead $lead)
    {
        try {
            // Note: In production, you'd need to cancel queued jobs
            // For now, the SendNurtureEmail job checks lead status before sending
            
            Log::info("Nurture workflow stopped for lead {$lead->id} (status: {$lead->status})");
            return true;
        } catch (\Exception $e) {
            Log::error("Failed to stop nurture workflow: {$e->getMessage()}");
            return false;
        }
    }

    /**
     * Calculate email open rate for a lead
     */
    public function getEmailOpenRate(Lead $lead)
    {
        $totalEmails = EmailLog::where('lead_id', $lead->id)->count();
        
        if ($totalEmails === 0) {
            return 0;
        }

        $openedEmails = EmailLog::where('lead_id', $lead->id)
            ->where('opened', true)
            ->count();

        return round(($openedEmails / $totalEmails) * 100, 2);
    }

    /**
     * Get email engagement score (0-100)
     */
    public function getEngagementScore(Lead $lead)
    {
        $emailsSent = EmailLog::where('lead_id', $lead->id)->count();
        $emailsOpened = EmailLog::where('lead_id', $lead->id)->where('opened', true)->count();

        if ($emailsSent === 0) {
            return 0;
        }

        // Calculate based on open rate and recency
        $openRate = ($emailsOpened / $emailsSent) * 100;
        
        // Recent activity bonus
        $recentOpens = EmailLog::where('lead_id', $lead->id)
            ->where('opened', true)
            ->where('created_at', '>=', now()->subDays(7))
            ->count();

        $recencyBonus = min($recentOpens * 10, 20); // Max 20 point bonus

        return min(round($openRate + $recencyBonus), 100);
    }

    /**
     * Check if lead should receive re-engagement email
     */
    public function shouldReceiveReEngagement(Lead $lead)
    {
        // Check if lead is lost
        if (!$lead->isLost()) {
            return false;
        }

        // Check if already sent re-engagement email in last 30 days
        $recentReEngagement = EmailLog::where('lead_id', $lead->id)
            ->where('type', 're_engagement')
            ->where('created_at', '>=', now()->subDays(30))
            ->exists();

        return !$recentReEngagement;
    }

    /**
     * Check if abandoned checkout email should be sent
     */
    public function shouldSendAbandonedCheckout(Lead $lead)
    {
        // Check if lead has a deal
        $deal = $lead->deal;
        
        if (!$deal) {
            return false;
        }

        // Check if deal is not won or lost
        if ($deal->isWon() || $deal->isLost()) {
            return false;
        }

        // Check if checkout was started (payment record exists but not paid)
        $hasUnpaidPayment = $deal->payments()
            ->where('status', 'pending')
            ->where('created_at', '<=', now()->subHour())
            ->exists();

        return $hasUnpaidPayment;
    }

    /**
     * Get email sending statistics
     */
    public function getEmailStats($startDate = null, $endDate = null)
    {
        $startDate = $startDate ?? now()->subDays(30);
        $endDate = $endDate ?? now();

        $stats = [
            'total_sent' => EmailLog::whereBetween('sent_at', [$startDate, $endDate])->count(),
            'total_opened' => EmailLog::where('opened', true)->whereBetween('sent_at', [$startDate, $endDate])->count(),
            'by_type' => [],
        ];

        // Group by type
        $types = ['welcome', 'nurture_1', 'nurture_2', 'nurture_3', 'nurture_4', 'nurture_5', 'thank_you', 're_engagement', 'abandoned_checkout'];
        
        foreach ($types as $type) {
            $sent = EmailLog::where('type', $type)->whereBetween('sent_at', [$startDate, $endDate])->count();
            $opened = EmailLog::where('type', $type)->where('opened', true)->whereBetween('sent_at', [$startDate, $endDate])->count();
            
            $stats['by_type'][$type] = [
                'sent' => $sent,
                'opened' => $opened,
                'open_rate' => $sent > 0 ? round(($opened / $sent) * 100, 2) : 0,
            ];
        }

        $stats['overall_open_rate'] = $stats['total_sent'] > 0 
            ? round(($stats['total_opened'] / $stats['total_sent']) * 100, 2) 
            : 0;

        return $stats;
    }
}
