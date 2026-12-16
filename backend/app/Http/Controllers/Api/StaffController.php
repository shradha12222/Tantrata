<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StaffController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(User::latest()->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => ['nullable', 'string', 'max:14', 'regex:/^(\+91[\-\s]?)?[6-9]\d{9}$/'],
            'email' => 'nullable|email|max:255',
            'role' => 'sometimes|in:super_admin,admin,staff',
            'is_active' => 'sometimes|boolean',
            'password' => 'required|string|min:6|confirmed',
        ]);

        $staff = User::create($validated);

        return response()->json($staff, 201);
    }

    public function show(User $staff): JsonResponse
    {
        return response()->json($staff->load('projects'));
    }

    public function update(Request $request, User $staff): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'phone' => ['nullable', 'string', 'max:14', 'regex:/^(\+91[\-\s]?)?[6-9]\d{9}$/'],
            'email' => 'nullable|email|max:255',
            'role' => 'sometimes|in:super_admin,admin,staff',
            'is_active' => 'sometimes|boolean',
            'password' => 'nullable|string|min:6|confirmed',
        ]);

        if (empty($validated['password'])) {
            unset($validated['password']);
        }

        $staff->update($validated);

        return response()->json($staff);
    }

    public function destroy(User $staff): JsonResponse
    {
        $staff->delete();

        return response()->json(['message' => 'Staff deleted']);
    }
}
