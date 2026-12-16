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
