<?php

use App\Services\ReminderService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('reminders:sync', function (ReminderService $reminderService) {
    $result = $reminderService->syncFromBillings();
    $this->info('Reminders synced: ' . json_encode($result));
})->purpose('Generate and dispatch automatic reminders from active billings and renewals');

Schedule::command('reminders:sync')
    ->dailyAt('09:00')
    ->timezone('Asia/Kolkata')
    ->withoutOverlapping();

Artisan::command('services:payment-reminders', function () {
    $today = \Carbon\Carbon::today('Asia/Kolkata');
    $recipient = env('REMINDER_GUEST_EMAIL', 'tantratasolutions@gmail.com');
    $sentCount = 0;

    $services = \App\Models\ProjectServiceItem::with(['project.client', 'payments', 'histories'])
        ->where('service_status', 'active')
        ->whereIn('payment_type', ['post_payment', 'hybrid'])
        ->whereNotNull('renewal_date')
        ->get();

    foreach ($services as $service) {
        $summary = $service->payment_summary;
        $outstanding = (float) ($summary['outstanding_amount'] ?? 0);
        if ($outstanding <= 0) {
            continue;
        }

        $renewalDate = \Carbon\Carbon::createFromFormat('Y-m-d', \Carbon\Carbon::parse($service->renewal_date)->format('Y-m-d'), 'Asia/Kolkata')->startOfDay();
        $daysLeft = (int) $today->diffInDays($renewalDate, false);
        $targetDays = $service->billing_frequency === 'yearly' ? [10, 5, 2] : [5, 2];
        $this->line("Service #{$service->id} ({$service->service_name}): daysLeft={$daysLeft}, outstanding={$outstanding}, freq={$service->billing_frequency}");

        if (!in_array($daysLeft, $targetDays, true)) {
            continue;
        }

        $renewalStr = $renewalDate->format('Y-m-d');
        $alreadySent = $service->histories->contains(function ($h) use ($daysLeft, $renewalStr) {
            return $h->event_type === 'payment_reminder_sent'
                && ($h->metadata['days_left'] ?? null) === $daysLeft
                && ($h->metadata['renewal_date'] ?? null) === $renewalStr;
        });
        if ($alreadySent) {
            continue;
        }

        $projectName = $service->project?->project_name ?: ('Project #' . $service->project_id);
        $clientName = $service->project?->client?->name ?: 'Client';
        $typeLabel = $service->payment_type === 'hybrid' ? 'Hybrid (50/50)' : 'Post-Payment';
        $amountFormatted = number_format($outstanding, 2);

        $isUrgent = $daysLeft <= 2;
        $bannerBg = $isUrgent ? '#dc2626' : '#f59e0b';
        $bannerText = $isUrgent
            ? "URGENT: PAYMENT DUE IN {$daysLeft} DAYS"
            : "REMINDER: PAYMENT DUE IN {$daysLeft} DAYS";

        $subject = ($isUrgent ? '[URGENT] ' : '[Reminder] ') . "Payment Due ({$daysLeft}d left): {$service->service_name} - ₹{$amountFormatted}";
        $html = "
        <div style='font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;'>
          <div style='background: {$bannerBg}; color: #ffffff; padding: 12px 18px; font-weight: 700; font-size: 14px; letter-spacing: 0.5px;'>
            {$bannerText}
          </div>
          <div style='padding: 18px; background: #ffffff; color: #1e293b; font-size: 14px; line-height: 1.6;'>
            <p style='margin: 0 0 12px;'>Hello,</p>
            <p style='margin: 0 0 14px;'>This is a payment reminder for the following service:</p>
            <table style='width: 100%; border-collapse: collapse; font-size: 13px;'>
              <tr><td style='padding: 6px 0; color: #64748b;'>Project</td><td style='padding: 6px 0; font-weight: 600;'>{$projectName}</td></tr>
              <tr><td style='padding: 6px 0; color: #64748b;'>Client</td><td style='padding: 6px 0; font-weight: 600;'>{$clientName}</td></tr>
              <tr><td style='padding: 6px 0; color: #64748b;'>Service</td><td style='padding: 6px 0; font-weight: 600;'>{$service->service_name}</td></tr>
              <tr><td style='padding: 6px 0; color: #64748b;'>Plan</td><td style='padding: 6px 0;'>" . ucfirst($service->billing_frequency) . " ({$typeLabel})</td></tr>
              <tr><td style='padding: 6px 0; color: #64748b;'>Due / Renewal Date</td><td style='padding: 6px 0; font-weight: 600;'>{$renewalStr} ({$daysLeft} days left)</td></tr>
              <tr><td style='padding: 8px 0; color: #64748b;'>Outstanding Amount</td><td style='padding: 8px 0; font-weight: 700; font-size: 16px; color: {$bannerBg};'>₹{$amountFormatted}</td></tr>
            </table>
            <p style='margin: 14px 0 0; font-size: 12px; color: #64748b;'>Once full payment is recorded in the system, reminders for this service will stop automatically.</p>
          </div>
        </div>";

        \Illuminate\Support\Facades\Mail::html($html, function ($msg) use ($recipient, $subject) {
            $msg->to($recipient)->subject($subject);
        });

        \App\Models\ProjectServiceHistory::create([
            'project_service_id' => $service->id,
            'event_type' => 'payment_reminder_sent',
            'title' => "Payment reminder sent ({$daysLeft} days before {$renewalStr}, ₹{$amountFormatted} due)",
            'metadata' => ['days_left' => $daysLeft, 'renewal_date' => $renewalStr, 'outstanding_amount' => $outstanding],
        ]);
        $sentCount++;
    }

    $this->info("Service payment reminders processed. Sent: {$sentCount}");
})->purpose('Send separate payment reminder emails for post_payment and hybrid services');

Schedule::command('services:payment-reminders')
    ->dailyAt('09:00')
    ->timezone('Asia/Kolkata')
    ->withoutOverlapping();
