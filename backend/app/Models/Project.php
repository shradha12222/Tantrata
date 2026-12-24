<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'service_id',
        'staff_id',
        'project_name',
        'start_date',
        'end_date',
        'domain_name',
        'domain_expiry',
        'hosting_provider',
        'hosting_expiry',
        'project_notes',
        'payment_plan',
        'price',
        'total_price_quoted',
        'payment_type',
        'payment_mode',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'total_price_quoted' => 'decimal:2',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(User::class, 'staff_id');
    }

    public function projectServices(): HasMany
    {
        return $this->hasMany(ProjectServiceItem::class, 'project_id');
    }
}

