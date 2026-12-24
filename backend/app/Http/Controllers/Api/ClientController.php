<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ClientController extends Controller
{
    public function index()
    {
        return response()->json(Client::latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120', 'regex:/^[\pL\s.\'-]+$/u'],
            'company_name' => ['nullable', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:20', 'regex:/^(\+91[\-\s]?)?[6-9]\d{9}$/', 'unique:clients,phone'],
            'email' => ['nullable', 'email:rfc,dns', 'max:150', 'unique:clients,email'],
            'gst_number' => ['nullable', 'string', 'max:30'],
            'notes' => ['nullable', 'string'],
        ], [
            'name.regex' => 'Client name can only contain letters and spaces.',
            'email.regex' => 'Invalid email format. Please enter a valid email (e.g. name@gmail.com).',
            'email.unique' => 'A client with this email already exists.',
            'phone.unique' => 'A client with this phone number already exists.',
            'phone.regex' => 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
        ]);

        $client = Client::create($validated);
        return response()->json($client, 201);
    }

    public function show(Client $client)
    {
        $client->load(['projects' => function ($q) { $q->with(['service', 'staff'])->latest('id'); }, 'billings' => function ($q) { $q->with(['service'])->latest('id'); }]);
        return response()->json($client);
    }

    public function update(Request $request, Client $client)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120', 'regex:/^[\pL\s.\'-]+$/u'],
            'company_name' => ['nullable', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:20', 'regex:/^(\+91[\-\s]?)?[6-9]\d{9}$/', Rule::unique('clients', 'phone')->ignore($client->id)],
            'email' => ['nullable', 'email:rfc,dns', 'max:150', 'regex:/^[a-zA-Z0-9._%+-]+@gmail\.com$/i', Rule::unique('clients', 'email')->ignore($client->id)],
            'gst_number' => ['nullable', 'string', 'max:30'],
            'notes' => ['nullable', 'string'],
        ], [
            'name.regex' => 'Client name can only contain letters and spaces.',
            'email.regex' => 'Invalid email format. Please enter a valid email (e.g. name@gmail.com).',
            'email.unique' => 'Another client already uses this email.',
            'phone.unique' => 'Another client already uses this phone number.',
            'phone.regex' => 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
        ]);

        $client->update($validated);
        $client->load(['projects' => function ($q) { $q->with(['service', 'staff'])->latest('id'); }, 'billings' => function ($q) { $q->with(['service'])->latest('id'); }]);
        return response()->json($client);
    }

    public function destroy(Client $client)
    {
        $client->delete();
        return response()->json(['message' => 'Client deleted']);
    }
}
