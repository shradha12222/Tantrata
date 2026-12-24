<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'client_id' => $this->client_id,
            'service_id' => $this->service_id,
            'staff_id' => $this->staff_id,
            'project_name' => $this->project_name,
            'start_date' => $this->start_date,
            'end_date' => $this->end_date,
            'domain_name' => $this->domain_name,
            'domain_expiry' => $this->domain_expiry,
            'hosting_provider' => $this->hosting_provider,
            'hosting_expiry' => $this->hosting_expiry,
            'project_notes' => $this->project_notes,
            'payment_plan' => $this->payment_plan,
            'price' => $this->price,
            'total_price_quoted' => $this->total_price_quoted,
            'payment_type' => $this->payment_type,
            'payment_mode' => $this->payment_mode,
            'client' => $this->whenLoaded('client'),
            'service' => $this->whenLoaded('service'),
            'staff' => $this->whenLoaded('staff'),
            'project_services' => $this->whenLoaded('projectServices'),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}


