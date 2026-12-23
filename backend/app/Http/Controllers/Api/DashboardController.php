<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Billing;
use App\Models\Client;
use App\Models\ProjectServiceItem;
use Illuminate\Support\Facades\Schema;

class DashboardController extends Controller
{
    public function index()
    {
        $totalClients = Client::count();

        $activeServices = Schema::hasTable('project_services')
            ? ProjectServiceItem::count()
            : 0;

        $pendingAmount = 0;
        $overdueBills = 0;
        $pendingBillsCount = 0;

        if (Schema::hasTable('billings')) {
            $pendingQuery = Billing::query()->whereIn('status', ['pending', 'partial', 'overdue']);
            $pendingAmount = (float) $pendingQuery->sum('balance_due');
            $pendingBillsCount = (int) $pendingQuery->count();

            $overdueBills = (int) Billing::query()
                ->where('status', 'overdue')
                ->orWhere(function ($q) {
                    $q->whereIn('status', ['pending', 'partial'])
                      ->whereNotNull('due_date')
                      ->whereDate('due_date', '<', now()->toDateString());
                })
                ->count();
        }

        $upcomingRenewals = Schema::hasTable('project_services') && Schema::hasColumn('project_services', 'renewal_date')
            ? ProjectServiceItem::whereBetween('renewal_date', [now()->toDateString(), now()->addDays(30)->toDateString()])
                ->orderBy('renewal_date')
                ->get()
            : collect();

        return response()->json([
            'pending_amount' => $pendingAmount,
            'pending_bills_count' => $pendingBillsCount,
            'renewals_count' => $upcomingRenewals->count(),
            'total_clients' => $totalClients,
            'active_services_count' => $activeServices,
            'overdue_bills_count' => $overdueBills,
            'upcoming_renewals' => $upcomingRenewals,
        ]);
    }
}
