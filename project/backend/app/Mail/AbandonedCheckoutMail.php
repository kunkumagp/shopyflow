<?php

namespace App\Mail;

use App\Models\Lead;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AbandonedCheckoutMail extends Mailable
{
    use Queueable, SerializesModels;

    public $lead;

    /**
     * Create a new message instance.
     */
    public function __construct(Lead $lead)
    {
        $this->lead = $lead;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Complete Your Purchase - Your Cart is Waiting! 🛒',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        $deal = $this->lead->deal;
        
        return new Content(
            view: 'emails.abandoned-checkout',
            with: [
                'leadName' => $this->lead->name,
                'dealValue' => $deal?->value ?? 0,
                'checkoutUrl' => config('app.frontend_url') . '/checkout?deal_id=' . $deal?->id,
                'urgencyMessage' => 'Complete your purchase within 24 hours to lock in this price!',
            ],
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
