<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NotificationLog;
use App\Models\ReminderSetting;
use App\Services\ReminderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function __construct(
        private readonly ReminderService $reminderService,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $logs = NotificationLog::with(['reminder', 'client'])
            ->latest('sent_at')
            ->limit((int) $request->input('limit', 50))
            ->get();

        $unreadCount = NotificationLog::whereNull('read_at')->count();

        return response()->json([
            'unread_count' => $unreadCount,
            'notifications' => $logs,
        ]);
    }

    public function markRead(NotificationLog $notification): JsonResponse
    {
        if (!$notification->read_at) {
            $notification->update(['read_at' => now()]);
        }

        return response()->json($notification);
    }

    public function markAllRead(): JsonResponse
    {
        NotificationLog::whereNull('read_at')->update(['read_at' => now()]);

        return response()->json(['message' => 'All notifications marked as read']);
    }

    public function settings(): JsonResponse
    {
        $this->reminderService->ensureDefaultSettings();

        return response()->json(ReminderSetting::all());
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'settings' => 'required|array',
            'settings.*.billing_type' => 'required|string',
            'settings.*.reminder_days' => 'required|integer|min:0|max:90',
            'settings.*.stages' => 'nullable|array',
            'settings.*.notification_enabled' => 'required|boolean',
            'settings.*.in_app_enabled' => 'required|boolean',
            'settings.*.email_enabled' => 'required|boolean',
            'settings.*.repeat_enabled' => 'required|boolean',
        ]);

        foreach ($validated['settings'] as $item) {
            ReminderSetting::updateOrCreate(
                ['billing_type' => $item['billing_type']],
                [
                    'reminder_days' => $item['reminder_days'],
                    'stages' => $item['stages'] ?? [$item['reminder_days'], 1, 0],
                    'notification_enabled' => $item['notification_enabled'],
                    'in_app_enabled' => $item['in_app_enabled'],
                    'email_enabled' => $item['email_enabled'],
                    'repeat_enabled' => $item['repeat_enabled'],
                ]
            );
        }

        return response()->json(ReminderSetting::all());
    }
}
