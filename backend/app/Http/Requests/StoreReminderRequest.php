<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreReminderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'client_id' => 'required|exists:clients,id',
            'related_type' => 'nullable|string|in:billings,services,projects,custom,Billing,Service,Project',
            'related_id' => 'nullable|integer',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'category' => 'required|string|max:100',
            'due_date' => 'required|date',
            'reminder_date' => 'required|date',
            'priority' => 'sometimes|in:low,medium,high',
            'notification_type' => 'sometimes|in:in_app,email,both',
            'repeat_frequency' => 'sometimes|in:one_time,monthly,yearly,custom',
            'status' => 'sometimes|in:active,completed,cancelled',
        ];
    }
}
