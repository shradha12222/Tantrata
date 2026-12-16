<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReminderSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'billing_type',
        'reminder_days',
        'stages',
        'notification_enabled',
        'in_app_enabled',
        'email_enabled',
        'repeat_enabled',
    ];

    protected $casts = [
        'stages' => 'array',
        'notification_enabled' => 'boolean',
        'in_app_enabled' => 'boolean',
        'email_enabled' => 'boolean',
        'repeat_enabled' => 'boolean',
    ];
}
