<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectServiceHistory extends Model
{
    use HasFactory;

    protected $table = 'project_service_histories';

    protected $fillable = [
        'project_service_id',
        'event_type',
        'title',
        'metadata',
    ];

    protected $casts = [
        'metadata' => 'array',
    ];

    public function projectService(): BelongsTo
    {
        return $this->belongsTo(ProjectServiceItem::class, 'project_service_id');
    }
}
