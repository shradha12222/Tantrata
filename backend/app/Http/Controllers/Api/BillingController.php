<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBillingRequest;
use App\Http\Requests\UpdateBillingRequest;
use App\Http\Resources\BillingResource;
use App\Models\Billing;
use App\Services\BillingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BillingController extends Controller
{
    public function __construct(
        private readonly BillingService $billingService,
    ) {
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $billings = $this->billingService->list($request->only(['status', 'client_id']));

        return BillingResource::collection($billings);
    }

    public function store(StoreBillingRequest $request): JsonResponse
    {
        $billing = $this->billingService->create($request->validated());

        return (new BillingResource($billing))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Billing $billing): BillingResource
    {
        $billing->load(['client', 'service']);

        return new BillingResource($billing);
    }

    public function update(UpdateBillingRequest $request, Billing $billing): BillingResource
    {
        $updated = $this->billingService->update($billing, $request->validated());

        return new BillingResource($updated);
    }

    public function markPaid(Billing $billing): BillingResource
    {
        $updated = $this->billingService->markPaid($billing);

        return new BillingResource($updated);
    }

    public function destroy(Billing $billing): JsonResponse
    {
        $this->billingService->delete($billing);

        return response()->json(['message' => 'Billing deleted']);
    }
}
