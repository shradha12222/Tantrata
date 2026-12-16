<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notification_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('reminder_id')->constrained()->cascadeOnDelete();
            $table->foreignId('client_id')->constrained()->cascadeOnDelete();
            $table->enum('notification_type', ['in_app', 'email'])->default('in_app');
            $table->string('notification_stage'); // e.g. 10_days_before, 5_days_before, 1_day_before, due_date, manual
            $table->timestamp('scheduled_at')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->enum('delivery_status', ['pending', 'sent', 'failed'])->default('sent');
            $table->text('error_message')->nullable();
            $table->timestamps();

            $table->unique(['reminder_id', 'notification_type', 'notification_stage'], 'unique_reminder_stage_log');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notification_logs');
    }
};
