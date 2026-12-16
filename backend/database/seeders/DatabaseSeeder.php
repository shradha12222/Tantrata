<?php

namespace Database\Seeders;

use App\Models\Billing;
use App\Models\Client;
use App\Models\Project;
use App\Models\Reminder;
use App\Models\Service;
use App\Models\User;
use App\Services\ReminderService;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $clients = collect([
            [
                'name' => 'Rahul Sharma',
                'company_name' => 'Sharma Enterprises',
                'phone' => '+919876543210',
                'email' => 'rahul@sharmaent.in',
                'gst' => '27AABCS1429B1ZB',
                'address' => 'Andheri West, Mumbai',
                'notes' => 'Priority annual client',
            ],
            [
                'name' => 'Priya Patel',
                'company_name' => 'Patel Tech Solutions',
                'phone' => '+919823456789',
                'email' => 'priya@pateltech.in',
                'gst' => '24AAACP1234A1Z5',
                'address' => 'SG Highway, Ahmedabad',
                'notes' => 'Monthly retainer',
            ],
            [
                'name' => 'Amit Verma',
                'company_name' => 'Verma Logistics',
                'phone' => '+919811223344',
                'email' => 'amit@vermalogistics.com',
                'gst' => null,
                'address' => 'Sector 62, Noida',
                'notes' => 'New e-commerce lead',
            ],
        ])->map(fn ($c) => Client::firstOrCreate(['email' => $c['email']], $c));

        $services = collect([
            ['name' => 'Domain & Hosting', 'default_price' => 6500, 'billing_cycle' => 'yearly', 'is_active' => true],
            ['name' => 'Website Development', 'default_price' => 45000, 'billing_cycle' => 'one_time', 'is_active' => true],
            ['name' => 'Digital Marketing', 'default_price' => 15000, 'billing_cycle' => 'monthly', 'is_active' => true],
            ['name' => 'Mobile App AMC', 'default_price' => 24000, 'billing_cycle' => 'yearly', 'is_active' => true],
        ])->map(fn ($s) => Service::firstOrCreate(['name' => $s['name']], $s));

        $staff = collect([
            ['name' => 'Asmi Patil', 'phone' => '+919800000001', 'email' => 'asmi@tantrata.com', 'password' => 'password123', 'role' => 'admin'],
            ['name' => 'Rohan Kulkarni', 'phone' => '+919800000002', 'email' => 'rohan@tantrata.com', 'password' => 'password123', 'role' => 'admin'],
            ['name' => 'Neha Joshi', 'phone' => '+919800000003', 'email' => 'neha@tantrata.com', 'password' => 'password123', 'role' => 'staff'],
        ])->map(fn ($st) => User::firstOrCreate(['email' => $st['email']], $st));

        Project::firstOrCreate(
            ['project_name' => 'Sharma E-Commerce Portal'],
            [
                'client_id' => $clients[0]->id,
                'service_id' => $services[1]->id,
                'staff_id' => $staff[1]->id,
                'payment_plan' => 'one_time',
                'price' => 25000,
                'total_price_quoted' => 45000,
                'payment_type' => 'Advance',
                'payment_mode' => 'UPI',
            ]
        );

        Project::firstOrCreate(
            ['project_name' => 'Patel Tech SEO & Ads'],
            [
                'client_id' => $clients[1]->id,
                'service_id' => $services[2]->id,
                'staff_id' => $staff[2]->id,
                'payment_plan' => 'monthly',
                'price' => 15000,
                'total_price_quoted' => 15000,
                'payment_type' => 'Full',
                'payment_mode' => 'Bank Transfer',
            ]
        );

        $today = Carbon::today('Asia/Kolkata');

        Billing::firstOrCreate(
            ['client_id' => $clients[0]->id, 'service_id' => $services[0]->id, 'domain_or_project' => 'sharmaent.in'],
            [
                'amount' => 6500,
                'billing_date' => $today->copy()->subDays(5)->toDateString(),
                'renewal_date' => $today->copy()->addDays(8)->toDateString(),
                'status' => 'pending',
                'notes' => 'Annual domain & hosting renewal',
            ]
        );

        Billing::firstOrCreate(
            ['client_id' => $clients[1]->id, 'service_id' => $services[2]->id, 'domain_or_project' => 'pateltech.in'],
            [
                'amount' => 15000,
                'billing_date' => $today->copy()->subDays(2)->toDateString(),
                'renewal_date' => $today->copy()->addDays(4)->toDateString(),
                'status' => 'pending',
                'notes' => 'Monthly marketing retainer',
            ]
        );

        Billing::firstOrCreate(
            ['client_id' => $clients[2]->id, 'service_id' => $services[3]->id, 'domain_or_project' => 'vermalogistics.com'],
            [
                'amount' => 24000,
                'billing_date' => $today->copy()->subDays(20)->toDateString(),
                'renewal_date' => $today->copy()->subDays(2)->toDateString(),
                'status' => 'overdue',
                'notes' => 'Overdue AMC renewal',
            ]
        );

        app(ReminderService::class)->syncFromBillings();

        Reminder::firstOrCreate(
            ['title' => 'Follow up on Sharma E-Commerce balance'],
            [
                'client_id' => $clients[0]->id,
                'related_type' => Project::class,
                'related_id' => Project::first()?->id,
                'description' => 'Collect remaining ₹20,000 after UAT',
                'category' => 'Project Payment',
                'due_date' => $today->copy()->addDays(3)->toDateString(),
                'reminder_date' => $today->toDateString(),
                'priority' => 'high',
                'notification_type' => 'in_app',
                'repeat_frequency' => 'one_time',
                'status' => 'active',
                'is_auto_generated' => false,
            ]
        );
    }
}
