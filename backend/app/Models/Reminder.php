<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Reminder extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'related_type',
        'related_id',
        'title',
        'description',
        'category',
        'due_date',
        'reminder_date',
        'priority',
        'notification_type',
        'repeat_frequency',
        'status',
        'completed_at',
        'snoozed_until',
        'is_auto_generated',
        'created_by',
    ];

    protected $casts = [
        'due_date' => 'date:Y-m-d',
        'reminder_date' => 'date:Y-m-d',
        'snoozed_until' => 'date:Y-m-d',
        'completed_at' => 'datetime',
        'is_auto_generated' => 'boolean',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function related(): MorphTo
    {
        return $this->morphTo();
    }

    public function notificationLogs(): HasMany
    {
        return $this->hasMany(NotificationLog::class);
    }
}
