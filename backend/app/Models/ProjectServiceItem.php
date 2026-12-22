<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProjectServiceItem extends Model
{
    use HasFactory;

    protected $table = 'project_services';

    protected $fillable = [
        'project_id',
        'service_id',
        'staff_id',
        'service_name',
        'description',
        'start_date',
        'renewal_date',
        'duration_label',
        'billing_frequency',
        'total_cost',
        'payment_type',
        'advance_percentage',
        'service_status',
    ];

    protected $casts = [
        'start_date' => 'date:Y-m-d',
        'renewal_date' => 'date:Y-m-d',
        'total_cost' => 'decimal:2',
        'advance_percentage' => 'decimal:2',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(User::class, 'staff_id');
    }

    public function periods(): HasMany
    {
        return $this->hasMany(ProjectServicePeriod::class, 'project_service_id')->orderByDesc('period_number');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(ProjectServicePayment::class, 'project_service_id')->orderByDesc('payment_date')->orderByDesc('id');
    }

    public function histories(): HasMany
    {
        return $this->hasMany(ProjectServiceHistory::class, 'project_service_id')->orderByDesc('id');
    }
}
