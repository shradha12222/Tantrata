<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBillingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'client_id' => 'sometimes|required|exists:clients,id',
            'service_id' => 'sometimes|required|exists:services,id',
            'domain_or_project' => 'nullable|string|max:255',
            'amount' => 'sometimes|required|numeric|min:0',
            'billing_date' => 'sometimes|required|date',
            'renewal_date' => 'nullable|date',
            'status' => 'sometimes|in:pending,paid,overdue',
            'notes' => 'nullable|string',
        ];
    }
}
