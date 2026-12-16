<?php

namespace App\Services;

use App\Models\Billing;
use Illuminate\Database\Eloquent\Collection;

class BillingService
{
    public function list(array $filters = []): Collection
    {
        $query = Billing::with(['client', 'service'])->latest('billing_date');

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['client_id'])) {
            $query->where('client_id', (int) $filters['client_id']);
        }

        return $query->get();
    }

    public function create(array $data): Billing
    {
        $billing = Billing::create($data);

        return $billing->load(['client', 'service']);
    }

    public function update(Billing $billing, array $data): Billing
    {
        if (($data['status'] ?? null) === 'paid' && !$billing->paid_at) {
            $data['paid_at'] = now();
        }

        $billing->update($data);

        return $billing->load(['client', 'service']);
    }

    public function markPaid(Billing $billing): Billing
    {
        $billing->update([
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        return $billing->load(['client', 'service']);
    }

    public function delete(Billing $billing): void
    {
        $billing->delete();
    }
}
