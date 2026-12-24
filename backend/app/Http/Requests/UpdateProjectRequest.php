<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProjectRequest extends FormRequest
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
            'staff_id' => 'nullable|exists:users,id',
            'project_name' => 'nullable|string|max:255',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'domain_name' => 'nullable|string|max:255',
            'domain_expiry' => 'nullable|date',
            'hosting_provider' => 'nullable|string|max:255',
            'hosting_expiry' => 'nullable|date',
            'project_notes' => 'nullable|string',
            'payment_plan' => 'sometimes|required|in:one_time,monthly,quarterly,yearly',
            'price' => 'sometimes|required|numeric|min:0',
            'total_price_quoted' => 'nullable|numeric|min:0',
            'payment_type' => 'nullable|in:Advance,Deposit,Installment,Finance,Cash,Final',
            'payment_mode' => 'nullable|in:Online,UPI,Cash,Bank Transfer,Card,Cheque',
        ];
    }
}

