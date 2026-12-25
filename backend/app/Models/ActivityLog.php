<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'module',
        'action_type',
        'actor',
        'description',
        'meta',
    ];

    protected $casts = [
        'meta' => 'array',
    ];
}
