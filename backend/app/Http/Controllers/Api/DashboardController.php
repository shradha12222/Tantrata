<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Billing;
use App\Models\Client;
use App\Models\Service;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $today = Carbon::today();
        $next30Days = Carbon::today()->addDays(30);

        $pendingAmount = Billing::whereIn('status', ['pending', 'overdue'])->sum('amount');
        $pendingCount = Billing::where('status', 'pending')->count();
        $overdueCount = Billing::where('status', 'overdue')->count();

        $upcomingRenewals = Billing::with(['client', 'service'])
            ->whereNotNull('renewal_date')
            ->whereBetween('renewal_date', [$today, $next30Days])
            ->orderBy('renewal_date')
            ->get();

        $upcomingBillings = Billing::with(['client', 'service'])
            ->whereIn('status', ['pending', 'overdue'])
            ->orderBy('billing_date')
            ->limit(10)
            ->get();

        return response()->json([
            'total_clients' => Client::count(),
            'total_services' => Service::count(),
            'pending_amount' => (float) $pendingAmount,
            'pending_count' => $pendingCount,
            'overdue_count' => $overdueCount,
            'upcoming_renewals_count' => $upcomingRenewals->count(),
            'upcoming_renewals' => $upcomingRenewals,
            'upcoming_billings' => $upcomingBillings,
        ]);
    }
}
