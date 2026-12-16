<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBillingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'client_id' => 'required|exists:clients,id',
            'service_id' => 'required|exists:services,id',
            'domain_or_project' => 'nullable|string|max:255',
            'amount' => 'required|numeric|min:0',
            'billing_date' => 'required|date',
            'renewal_date' => 'nullable|date',
            'status' => 'nullable|in:pending,paid,overdue',
            'notes' => 'nullable|string',
        ];
    }
}
