<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Billing;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BillingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Billing::with(['client', 'service'])->latest('billing_date');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('client_id')) {
            $query->where('client_id', $request->integer('client_id'));
        }

        return response()->json($query->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'client_id' => 'required|exists:clients,id',
            'service_id' => 'required|exists:services,id',
            'domain_or_project' => 'nullable|string|max:255',
            'amount' => 'required|numeric|min:0',
            'billing_date' => 'required|date',
            'renewal_date' => 'nullable|date',
            'status' => 'nullable|in:pending,paid,overdue',
            'notes' => 'nullable|string',
        ]);

        $billing = Billing::create($validated);
        $billing->load(['client', 'service']);

        return response()->json($billing, 201);
    }

    public function show(Billing $billing): JsonResponse
    {
        $billing->load(['client', 'service']);
        return response()->json($billing);
    }

    public function update(Request $request, Billing $billing): JsonResponse
    {
        $validated = $request->validate([
            'client_id' => 'sometimes|required|exists:clients,id',
            'service_id' => 'sometimes|required|exists:services,id',
            'domain_or_project' => 'nullable|string|max:255',
            'amount' => 'sometimes|required|numeric|min:0',
            'billing_date' => 'sometimes|required|date',
            'renewal_date' => 'nullable|date',
            'status' => 'sometimes|in:pending,paid,overdue',
            'notes' => 'nullable|string',
        ]);

        if (($validated['status'] ?? null) === 'paid' && !$billing->paid_at) {
            $validated['paid_at'] = now();
        }

        $billing->update($validated);
        $billing->load(['client', 'service']);

        return response()->json($billing);
    }

    public function markPaid(Billing $billing): JsonResponse
    {
        $billing->update([
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        $billing->load(['client', 'service']);
        return response()->json($billing);
    }

    public function destroy(Billing $billing): JsonResponse
    {
        $billing->delete();
        return response()->json(['message' => 'Billing deleted']);
    }
}
