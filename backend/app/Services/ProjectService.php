<?php

namespace App\Services;

use App\Models\Project;
use Illuminate\Database\Eloquent\Collection;

class ProjectService
{
    public function list(array $filters = []): Collection
    {
        $query = Project::with(['client', 'service', 'staff', 'projectServices'])->latest();

        if (!empty($filters['client_id'])) {
            $query->where('client_id', (int) $filters['client_id']);
        }

        if (!empty($filters['service_id'])) {
            $query->where('service_id', (int) $filters['service_id']);
        }

        if (!empty($filters['payment_plan'])) {
            $query->where('payment_plan', $filters['payment_plan']);
        }

        return $query->get();
    }

    public function create(array $data): Project
    {
        $project = Project::create($data);

        return $project->load(['client', 'service', 'staff', 'projectServices']);
    }

    public function update(Project $project, array $data): Project
    {
        $project->update($data);

        return $project->load(['client', 'service', 'staff', 'projectServices']);
    }

    public function delete(Project $project): void
    {
        $project->delete();
    }
}
