<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_service_periods', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_service_id')->constrained('project_services')->cascadeOnDelete();
            $table->unsignedInteger('period_number')->default(1);
            $table->date('start_date');
            $table->date('renewal_date');
            $table->decimal('total_cost', 12, 2);
            $table->enum('status', ['active', 'renewed', 'expired', 'cancelled'])->default('active');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_service_periods');
    }
};
