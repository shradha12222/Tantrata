<?php

namespace App\Mail;

use App\Models\Reminder;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ReminderNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly Reminder $reminder,
        public readonly string $stage = 'manual',
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "[Tantrata Reminder] {$this->reminder->title} (Due: {$this->reminder->due_date?->format('d M Y')})",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.reminder',
        );
    }
}
