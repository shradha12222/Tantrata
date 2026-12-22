<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('service_id')->nullable()->constrained()->nullOnDelete();
            $table->string('service_name');
            $table->text('description')->nullable();
            $table->date('start_date');
            $table->date('renewal_date');
            $table->string('duration_label')->nullable();
            $table->enum('billing_frequency', ['monthly', 'quarterly', 'half_yearly', 'yearly', 'custom'])->default('yearly');
            $table->decimal('total_cost', 12, 2);
            $table->enum('payment_type', ['pre_payment', 'hybrid', 'post_payment'])->default('pre_payment');
            $table->decimal('advance_percentage', 5, 2)->default(50.00);
            $table->enum('service_status', ['active', 'pending', 'expired', 'cancelled'])->default('active');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_services');
    }
};
