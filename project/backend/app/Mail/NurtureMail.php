<?php

namespace App\Mail;

use App\Models\Lead;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NurtureMail extends Mailable
{
    use Queueable, SerializesModels;

    public $lead;
    public $sequenceNumber;

    /**
     * Create a new message instance.
     */
    public function __construct(Lead $lead, int $sequenceNumber)
    {
        $this->lead = $lead;
        $this->sequenceNumber = $sequenceNumber;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $subjects = [
            1 => 'Getting Started with ShopyFlow',
            2 => 'Unlock the Power of Marketing Automation',
            3 => 'Success Stories from Our Customers',
            4 => 'Exclusive Tips for Growing Your Business',
            5 => 'Special Offer Inside - Limited Time!',
        ];

        return new Envelope(
            subject: $subjects[$this->sequenceNumber] ?? 'ShopyFlow Update',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.nurture',
            with: [
                'leadName' => $this->lead->name,
                'sequenceNumber' => $this->sequenceNumber,
                'pricingUrl' => config('app.frontend_url') . '/pricing',
                'featuresUrl' => config('app.frontend_url') . '/features',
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
