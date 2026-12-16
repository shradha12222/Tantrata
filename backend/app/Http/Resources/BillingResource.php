<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BillingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'client_id' => $this->client_id,
            'service_id' => $this->service_id,
            'domain_or_project' => $this->domain_or_project,
            'amount' => $this->amount,
            'billing_date' => $this->billing_date?->format('Y-m-d'),
            'renewal_date' => $this->renewal_date?->format('Y-m-d'),
            'status' => $this->status,
            'paid_at' => $this->paid_at?->toISOString(),
            'notes' => $this->notes,
            'client' => $this->whenLoaded('client'),
            'service' => $this->whenLoaded('service'),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
