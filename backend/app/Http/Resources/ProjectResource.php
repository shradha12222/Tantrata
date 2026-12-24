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


