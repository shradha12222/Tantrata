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
            'phone' => ['nullable', 'string', 'max:20', 'unique:clients,phone'],
            'email' => ['nullable', 'email:rfc', 'max:150', 'unique:clients,email'],
            'gst_number' => ['nullable', 'string', 'max:30'],
            'notes' => ['nullable', 'string'],
        ], [
            'name.regex' => 'Client name can only contain letters and spaces.',
            'email.unique' => 'A client with this email already exists.',
            'phone.unique' => 'A client with this phone number already exists.',
        ]);

        $client = Client::create($validated);
        return response()->json($client, 201);
    }

    public function show(Client $client)
    {
        return response()->json($client);
    }

    public function update(Request $request, Client $client)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120', 'regex:/^[\pL\s.\'-]+$/u'],
            'company_name' => ['nullable', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:20', Rule::unique('clients', 'phone')->ignore($client->id)],
            'email' => ['nullable', 'email:rfc', 'max:150', Rule::unique('clients', 'email')->ignore($client->id)],
            'gst_number' => ['nullable', 'string', 'max:30'],
            'notes' => ['nullable', 'string'],
        ], [
            'name.regex' => 'Client name can only contain letters and spaces.',
            'email.unique' => 'Another client already uses this email.',
            'phone.unique' => 'Another client already uses this phone number.',
        ]);

        $client->update($validated);
        return response()->json($client);
    }

    public function destroy(Client $client)
    {
        $client->delete();
        return response()->json(['message' => 'Client deleted']);
    }
}