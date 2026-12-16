<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Client extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'company_name',
        'phone',
        'email',
        'gst',
        'address',
        'notes',
    ];

    public function billings(): HasMany
    {
        return $this->hasMany(Billing::class);
    }

    public function projects(): HasMany
    {
        return $this->hasMany(Project::class);
    }
}
