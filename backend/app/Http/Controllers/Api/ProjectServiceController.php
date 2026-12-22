<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\ProjectServiceItem;
use App\Services\ProjectServiceManager;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectServiceController extends Controller
{
    public function __construct(
        private readonly ProjectServiceManager $manager,
    ) {
    }

    public function index(Project $project): JsonResponse
    {
        $items = ProjectServiceItem::with(['periods', 'payments.period', 'service'])
            ->where('project_id', $project->id)
            ->orderByDesc('id')
            ->get()
            ->map(fn (ProjectServiceItem $item) => $this->manager->enrich($item));

        return response()->json($items);
    }

    public function store(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'service_id' => 'nullable|exists:services,id',
            'staff_id' => 'nullable|exists:users,id',
            'service_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'required|date',
            'renewal_date' => 'required|date|after_or_equal:start_date',
            'duration_label' => 'nullable|string|max:100',
            'billing_frequency' => 'required|in:monthly,quarterly,half_yearly,yearly,custom',
            'total_cost' => 'required|numeric|min:0',
            'payment_type' => 'required|in:pre_payment,hybrid,post_payment',
            'advance_percentage' => 'nullable|numeric|min:0|max:100',
            'service_status' => 'sometimes|in:active,pending,expired,cancelled',
        ]);

        $created = $this->manager->create($project, $validated);
        try { \Illuminate\Support\Facades\Artisan::call('services:payment-reminders'); } catch (\Throwable $e) {}
        return response()->json($created, 201);
    }

    public function show(ProjectServiceItem $projectService): JsonResponse
    {
        return response()->json($this->manager->enrich($projectService));
    }

    public function update(Request $request, ProjectServiceItem $projectService): JsonResponse
    {
        $validated = $request->validate([
            'service_id' => 'nullable|exists:services,id',
            'staff_id' => 'nullable|exists:users,id',
            'service_name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'sometimes|required|date',
            'renewal_date' => 'sometimes|required|date',
            'duration_label' => 'nullable|string|max:100',
            'billing_frequency' => 'sometimes|in:monthly,quarterly,half_yearly,yearly,custom',
            'total_cost' => 'sometimes|numeric|min:0',
            'payment_type' => 'sometimes|in:pre_payment,hybrid,post_payment',
            'advance_percentage' => 'nullable|numeric|min:0|max:100',
            'service_status' => 'sometimes|in:active,pending,expired,cancelled',
        ]);

        $updated = $this->manager->update($projectService, $validated);
        try { \Illuminate\Support\Facades\Artisan::call('services:payment-reminders'); } catch (\Throwable $e) {}
        return response()->json($updated);
    }

    public function recordPayment(Request $request, ProjectServiceItem $projectService): JsonResponse
    {
        $validated = $request->validate([
            'payment_date' => 'required|date',
            'amount' => 'required|numeric|min:0.01',
            'payment_stage' => 'required|in:advance,post_service,additional',
            'payment_method' => 'required|in:Cash,UPI,Bank Transfer,Card,Other',
            'transaction_reference' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
            'payment_status' => 'sometimes|in:successful,pending,failed',
            'allow_overpayment' => 'sometimes|boolean',
        ]);

        return response()->json($this->manager->recordPayment($projectService, $validated), 201);
    }

    public function renew(Request $request, ProjectServiceItem $projectService): JsonResponse
    {
        $validated = $request->validate([
            'start_date' => 'nullable|date',
            'renewal_date' => 'nullable|date',
            'total_cost' => 'nullable|numeric|min:0',
        ]);

        return response()->json(
            $this->manager->renew(
                $projectService,
                $validated['start_date'] ?? null,
                $validated['renewal_date'] ?? null,
                isset($validated['total_cost']) ? (float) $validated['total_cost'] : null
            )
        );
    }

    public function destroy(ProjectServiceItem $projectService): JsonResponse
    {
        $projectService->delete();

        return response()->json(['message' => 'Project service deleted']);
    }
}
