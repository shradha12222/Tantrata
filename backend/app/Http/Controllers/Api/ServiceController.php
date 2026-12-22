<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    public function index(): JsonResponse
    {
        $services = Service::latest()->get();
        return response()->json($services);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'default_price' => 'nullable|numeric|min:0',
            'billing_cycle' => 'nullable|in:one_time,monthly,yearly',
            'is_active' => 'sometimes|boolean',
        ]);
        $validated['default_price'] = $validated['default_price'] ?? 0;
        $validated['billing_cycle'] = $validated['billing_cycle'] ?? 'yearly';

        $service = Service::create($validated);
        return response()->json($service, 201);
    }

    public function show(Service $service): JsonResponse
    {
        return response()->json($service);
    }

    public function update(Request $request, Service $service): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'default_price' => 'nullable|numeric|min:0',
            'billing_cycle' => 'nullable|in:one_time,monthly,yearly',
            'is_active' => 'sometimes|boolean',
        ]);

        $service->update($validated);
        return response()->json($service);
    }

    public function destroy(Service $service): JsonResponse
    {
        $service->delete();
        return response()->json(['message' => 'Service deleted']);
    }
}
