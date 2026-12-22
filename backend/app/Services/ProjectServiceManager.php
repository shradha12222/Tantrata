<?php

namespace App\Services;

use App\Models\Project;
use App\Models\ProjectServiceHistory;
use App\Models\ProjectServiceItem;
use App\Models\ProjectServicePayment;
use App\Models\ProjectServicePeriod;
use App\Models\Reminder;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProjectServiceManager
{
    public function calculateDurationLabel(string $startDate, string $renewalDate): string
    {
        $start = Carbon::parse($startDate)->startOfDay();
        $end = Carbon::parse($renewalDate)->startOfDay();
        if ($end->lessThanOrEqualTo($start)) {
            return '0 Days';
        }

        $months = $start->diffInMonths($end);
        if ($months >= 1) {
            return $months . ($months === 1 ? ' Month' : ' Months');
        }

        $days = $start->diffInDays($end);
        return $days . ($days === 1 ? ' Day' : ' Days');
    }

    public function computePaymentSummary(ProjectServiceItem $item): array
    {
        $total = (float) $item->total_cost;
        $advPct = (float) ($item->advance_percentage ?? 50);

        $expectedAdvance = match ($item->payment_type) {
            'pre_payment' => $total,
            'hybrid' => round($total * ($advPct / 100), 2),
            'post_payment' => 0.00,
            default => $total,
        };
        $expectedPost = round(max(0, $total - $expectedAdvance), 2);

        $successful = $item->payments->where('payment_status', 'successful');
        $advancePaid = round((float) $successful->where('payment_stage', 'advance')->sum('amount'), 2);
        $postPaid = round((float) $successful->where('payment_stage', 'post_service')->sum('amount'), 2);
        $additionalPaid = round((float) $successful->where('payment_stage', 'additional')->sum('amount'), 2);

        $totalReceived = round($advancePaid + $postPaid + $additionalPaid, 2);
        $outstanding = round(max(0, $total - $totalReceived), 2);

        if ($totalReceived <= 0) {
            $paymentStatus = 'Unpaid';
        } elseif ($totalReceived > $total) {
            $paymentStatus = 'Overpaid';
        } elseif ($totalReceived >= $total) {
            $paymentStatus = 'Fully Paid';
        } else {
            $paymentStatus = 'Partially Paid';
        }

        return [
            'total_service_amount' => $total,
            'payment_type' => $item->payment_type,
            'advance_amount' => $expectedAdvance,
            'advance_amount_paid' => $advancePaid,
            'post_service_amount' => $expectedPost,
            'post_service_amount_paid' => $postPaid,
            'additional_amount_paid' => $additionalPaid,
            'total_amount_received' => $totalReceived,
            'outstanding_amount' => $outstanding,
            'payment_status' => $paymentStatus,
        ];
    }

    public function enrich(ProjectServiceItem $item): array
    {
        $item->loadMissing(['periods', 'payments', 'service', 'staff', 'histories']);
        $arr = $item->toArray();
        $arr['payment_summary'] = $this->computePaymentSummary($item);
        return $arr;
    }

    public function create(Project $project, array $data): array
    {
        return DB::transaction(function () use ($project, $data) {
            $data['project_id'] = $project->id;
            $data['duration_label'] = $data['duration_label'] ?? $this->calculateDurationLabel($data['start_date'], $data['renewal_date']);
            $data['advance_percentage'] = $data['advance_percentage'] ?? 50.00;

            $item = ProjectServiceItem::create($data);

            ProjectServicePeriod::create([
                'project_service_id' => $item->id,
                'period_number' => 1,
                'start_date' => $item->start_date->toDateString(),
                'renewal_date' => $item->renewal_date->toDateString(),
                'total_cost' => $item->total_cost,
                'status' => 'active',
            ]);

            $this->logHistory($item, 'service_created', "Service '{$item->service_name}' created ({$item->billing_frequency}, ₹{$item->total_cost})");
            $this->syncServiceReminder($item);

            return $this->enrich($item);
        });
    }

    public function update(ProjectServiceItem $item, array $data): array
    {
        if (isset($data['start_date']) || isset($data['renewal_date'])) {
            $start = $data['start_date'] ?? $item->start_date->toDateString();
            $end = $data['renewal_date'] ?? $item->renewal_date->toDateString();
            $data['duration_label'] = $data['duration_label'] ?? $this->calculateDurationLabel($start, $end);
        }

        $old = $item->only(['billing_frequency', 'staff_id', 'start_date', 'renewal_date', 'service_status']);
        $item->update($data);
        $fresh = $item->fresh();

        if (isset($data['billing_frequency']) && $old['billing_frequency'] !== $fresh->billing_frequency) {
            $this->logHistory($fresh, 'plan_changed', "Plan changed from {$old['billing_frequency']} to {$fresh->billing_frequency}");
        }
        if (array_key_exists('staff_id', $data) && (int) $old['staff_id'] !== (int) $fresh->staff_id) {
            $this->logHistory($fresh, 'staff_changed', 'Assigned staff updated');
        }
        if (isset($data['service_status']) && $old['service_status'] !== $fresh->service_status) {
            $this->logHistory($fresh, 'status_changed', "Status changed from {$old['service_status']} to {$fresh->service_status}");
        }

        $this->syncServiceReminder($fresh);

        return $this->enrich($fresh);
    }

    public function recordPayment(ProjectServiceItem $item, array $data): array
    {
        return DB::transaction(function () use ($item, $data) {
            $item->loadMissing(['payments', 'periods']);
            $summary = $this->computePaymentSummary($item);

            $allowOverpayment = (bool) ($data['allow_overpayment'] ?? false);
            $amount = (float) $data['amount'];

            if (!$allowOverpayment && ($summary['total_amount_received'] + $amount) > ((float) $item->total_cost + 0.01)) {
                throw ValidationException::withMessages([
                    'amount' => ["Payment exceeds remaining outstanding balance (₹{$summary['outstanding_amount']})."],
                ]);
            }

            $activePeriod = $item->periods->where('status', 'active')->first();

            ProjectServicePayment::create([
                'project_service_id' => $item->id,
                'project_service_period_id' => $activePeriod?->id,
                'payment_date' => $data['payment_date'],
                'amount' => $amount,
                'payment_stage' => $data['payment_stage'],
                'payment_method' => $data['payment_method'],
                'transaction_reference' => $data['transaction_reference'] ?? null,
                'notes' => $data['notes'] ?? null,
                'payment_status' => $data['payment_status'] ?? 'successful',
            ]);

            $fresh = $item->fresh(['payments', 'periods']);
            $newSummary = $this->computePaymentSummary($fresh);
            if ($newSummary['payment_status'] === 'Fully Paid' && $fresh->billing_frequency !== 'custom') {
                $nextRenewal = match ($fresh->billing_frequency) {
                    'monthly' => Carbon::parse($fresh->renewal_date)->addMonth(),
                    'quarterly' => Carbon::parse($fresh->renewal_date)->addMonths(3),
                    'half_yearly' => Carbon::parse($fresh->renewal_date)->addMonths(6),
                    default => Carbon::parse($fresh->renewal_date)->addYear(),
                };
                $fresh->update(['renewal_date' => $nextRenewal->toDateString()]);
            }
            $this->logHistory($fresh, 'payment_recorded', "Payment of ₹{$amount} recorded via {$data['payment_method']}");
            $this->syncServiceReminder($fresh->fresh());

            return $this->enrich($fresh->fresh());
        });
    }

    public function syncServiceReminder(ProjectServiceItem $item): void
    {
        $item->loadMissing(['project', 'payments']);
        if (!$item->project || !$item->project->client_id) {
            return;
        }

        $summary = $this->computePaymentSummary($item);
        if ($summary['payment_status'] === 'Fully Paid') {
            Reminder::where('related_type', ProjectServiceItem::class)
                ->where('related_id', $item->id)
                ->where('status', 'active')
                ->update(['status' => 'completed', 'completed_at' => now()]);
            return;
        }

        if (!in_array($item->payment_type, ['post_payment', 'hybrid'], true)) {
            return;
        }

        $dueDate = Carbon::parse($item->renewal_date)->startOfDay();
        $reminderDate = $dueDate->copy()->subDays(5);
        $label = $item->payment_type === 'post_payment' ? 'Post-Payment Due' : 'Hybrid Balance (50%) Due';
        $title = "{$item->service_name} — {$label} (₹{$summary['outstanding_amount']})";

        Reminder::updateOrCreate(
            [
                'related_type' => ProjectServiceItem::class,
                'related_id' => $item->id,
                'is_auto_generated' => true,
            ],
            [
                'client_id' => $item->project->client_id,
                'title' => $title,
                'description' => "Auto-reminder 5 days before due date for {$item->service_name}",
                'category' => 'Project Payment',
                'due_date' => $dueDate->toDateString(),
                'reminder_date' => $reminderDate->toDateString(),
                'priority' => 'high',
                'notification_type' => 'in_app',
                'repeat_frequency' => in_array($item->billing_frequency, ['monthly', 'yearly'], true) ? $item->billing_frequency : 'one_time',
                'status' => 'active',
            ]
        );
    }

    public function renew(ProjectServiceItem $item, ?string $newStartDate = null, ?string $newRenewalDate = null, ?float $newCost = null): array
    {
        return DB::transaction(function () use ($item, $newStartDate, $newRenewalDate, $newCost) {
            $item->loadMissing('periods');
            $currentPeriod = $item->periods->where('status', 'active')->first();
            $nextNumber = ($item->periods->max('period_number') ?? 0) + 1;

            if ($currentPeriod) {
                $currentPeriod->update(['status' => 'renewed']);
            }

            $start = Carbon::parse($newStartDate ?? $item->renewal_date->toDateString());
            if ($newRenewalDate) {
                $renewal = Carbon::parse($newRenewalDate);
            } else {
                $renewal = match ($item->billing_frequency) {
                    'monthly' => $start->copy()->addMonth(),
                    'quarterly' => $start->copy()->addMonths(3),
                    'half_yearly' => $start->copy()->addMonths(6),
                    default => $start->copy()->addYear(),
                };
            }

            $cost = $newCost ?? (float) $item->total_cost;

            ProjectServicePeriod::create([
                'project_service_id' => $item->id,
                'period_number' => $nextNumber,
                'start_date' => $start->toDateString(),
                'renewal_date' => $renewal->toDateString(),
                'total_cost' => $cost,
                'status' => 'active',
            ]);

            $item->update([
                'start_date' => $start->toDateString(),
                'renewal_date' => $renewal->toDateString(),
                'duration_label' => $this->calculateDurationLabel($start->toDateString(), $renewal->toDateString()),
                'total_cost' => $cost,
                'service_status' => 'active',
            ]);

            $this->logHistory($item, 'service_renewed', "Renewed for period #{$nextNumber} ({$start->toDateString()} → {$renewal->toDateString()})");

            return $this->enrich($item->fresh());
        });
    }

    private function logHistory(ProjectServiceItem $item, string $eventType, string $title, array $metadata = []): void
    {
        ProjectServiceHistory::create([
            'project_service_id' => $item->id,
            'event_type' => $eventType,
            'title' => $title,
            'metadata' => $metadata ?: null,
        ]);
    }
}
