<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProjectServicePeriod extends Model
{
    use HasFactory;

    protected $table = 'project_service_periods';

    protected $fillable = [
        'project_service_id',
        'period_number',
        'start_date',
        'renewal_date',
        'total_cost',
        'status',
    ];

    protected $casts = [
        'start_date' => 'date:Y-m-d',
        'renewal_date' => 'date:Y-m-d',
        'total_cost' => 'decimal:2',
    ];

    public function projectService(): BelongsTo
    {
        return $this->belongsTo(ProjectServiceItem::class, 'project_service_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(ProjectServicePayment::class, 'project_service_period_id');
    }
}
