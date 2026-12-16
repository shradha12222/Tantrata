<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreReminderRequest;
use App\Http\Requests\UpdateReminderRequest;
use App\Models\Reminder;
use App\Services\ReminderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReminderController extends Controller
{
    public function __construct(
        private readonly ReminderService $reminderService,
    ) {
    }

    public function dashboard(): JsonResponse
    {
        return response()->json($this->reminderService->dashboard());
    }

    public function index(Request $request): JsonResponse
    {
        $reminders = $this->reminderService->list(
            $request->only(['status', 'priority', 'category', 'client_id', 'scope', 'search'])
        );

        return response()->json($reminders);
    }

    public function store(StoreReminderRequest $request): JsonResponse
    {
        $reminder = $this->reminderService->create($request->validated());

        return response()->json($reminder, 201);
    }

    public function show(Reminder $reminder): JsonResponse
    {
        return response()->json($reminder->load(['client', 'related', 'notificationLogs']));
    }

    public function update(UpdateReminderRequest $request, Reminder $reminder): JsonResponse
    {
        $updated = $this->reminderService->update($reminder, $request->validated());

        return response()->json($updated);
    }

    public function complete(Reminder $reminder): JsonResponse
    {
        return response()->json($this->reminderService->complete($reminder));
    }

    public function snooze(Request $request, Reminder $reminder): JsonResponse
    {
        $validated = $request->validate([
            'snoozed_until' => 'required|date',
        ]);

        return response()->json($this->reminderService->snooze($reminder, $validated['snoozed_until']));
    }

    public function reschedule(Request $request, Reminder $reminder): JsonResponse
    {
        $validated = $request->validate([
            'reminder_date' => 'required|date',
            'due_date' => 'nullable|date',
        ]);

        return response()->json(
            $this->reminderService->reschedule($reminder, $validated['reminder_date'], $validated['due_date'] ?? null)
        );
    }

    public function cancel(Reminder $reminder): JsonResponse
    {
        return response()->json($this->reminderService->cancel($reminder));
    }

    public function sync(): JsonResponse
    {
        return response()->json($this->reminderService->syncFromBillings());
    }

    public function destroy(Reminder $reminder): JsonResponse
    {
        $reminder->delete();

        return response()->json(['message' => 'Reminder deleted']);
    }
}
