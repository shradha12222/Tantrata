<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectServicePayment extends Model
{
    use HasFactory;

    protected $table = 'project_service_payments';

    protected $fillable = [
        'project_service_id',
        'project_service_period_id',
        'payment_date',
        'amount',
        'payment_stage',
        'payment_method',
        'transaction_reference',
        'notes',
        'payment_status',
    ];

    protected $casts = [
        'payment_date' => 'date:Y-m-d',
        'amount' => 'decimal:2',
    ];

    public function projectService(): BelongsTo
    {
        return $this->belongsTo(ProjectServiceItem::class, 'project_service_id');
    }

    public function period(): BelongsTo
    {
        return $this->belongsTo(ProjectServicePeriod::class, 'project_service_period_id');
    }
}
