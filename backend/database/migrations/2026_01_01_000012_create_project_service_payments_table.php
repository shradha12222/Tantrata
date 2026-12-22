<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_service_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_service_id')->constrained('project_services')->cascadeOnDelete();
            $table->foreignId('project_service_period_id')->nullable()->constrained('project_service_periods')->nullOnDelete();
            $table->date('payment_date');
            $table->decimal('amount', 12, 2);
            $table->enum('payment_stage', ['advance', 'post_service', 'additional'])->default('advance');
            $table->enum('payment_method', ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Other'])->default('UPI');
            $table->string('transaction_reference')->nullable();
            $table->text('notes')->nullable();
            $table->enum('payment_status', ['successful', 'pending', 'failed'])->default('successful');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_service_payments');
    }
};
