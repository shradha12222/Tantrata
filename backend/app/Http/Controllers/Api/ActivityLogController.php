<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = ActivityLog::query()->latest('created_at')->latest('id');

        if ($request->filled('module') && $request->string('module')->toString() !== 'all') {
            $query->where('module', $request->string('module')->toString());
        }

        if ($request->filled('date')) {
            $query->whereDate('created_at', $request->string('date')->toString());
        }

        if ($request->filled('search')) {
            $q = '%' . $request->string('search')->toString() . '%';
            $query->where(function ($sub) use ($q) {
                $sub->where('description', 'like', $q)
                    ->orWhere('action_type', 'like', $q)
                    ->orWhere('module', 'like', $q)
                    ->orWhere('actor', 'like', $q);
            });
        }

        $limit = min(max((int) $request->input('limit', 200), 1), 500);

        return response()->json($query->limit($limit)->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'module' => ['required', 'string', 'max:60'],
            'action_type' => ['required', 'string', 'max:60'],
            'actor' => ['nullable', 'string', 'max:120'],
            'description' => ['required', 'string', 'max:500'],
            'meta' => ['nullable', 'array'],
        ]);

        $log = ActivityLog::create([
            'module' => $validated['module'],
            'action_type' => $validated['action_type'],
            'actor' => $validated['actor'] ?? 'Admin',
            'description' => $validated['description'],
            'meta' => $validated['meta'] ?? null,
        ]);

        return response()->json($log, 201);
    }
}
