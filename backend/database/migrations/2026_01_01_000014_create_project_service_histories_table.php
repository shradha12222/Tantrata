<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_service_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_service_id')->constrained('project_services')->cascadeOnDelete();
            $table->string('event_type'); // service_created, plan_changed, staff_changed, dates_updated, status_changed, payment_recorded, service_renewed
            $table->string('title');
            $table->json('metadata')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_service_histories');
    }
};
