<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Service extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'default_price',
        'billing_cycle',
    ];

    protected $casts = [
        'default_price' => 'decimal:2',
    ];

    public function billings(): HasMany
    {
        return $this->hasMany(Billing::class);
    }
}
