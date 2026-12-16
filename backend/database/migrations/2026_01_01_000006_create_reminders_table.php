<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reminders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained()->cascadeOnDelete();
            $table->string('related_type')->nullable(); // App\Models\Billing, Service, Project, or null for custom
            $table->unsignedBigInteger('related_id')->nullable();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('category')->default('Custom Reminder');
            $table->date('due_date');
            $table->date('reminder_date');
            $table->enum('priority', ['low', 'medium', 'high'])->default('medium');
            $table->enum('notification_type', ['in_app', 'email', 'both'])->default('in_app');
            $table->enum('repeat_frequency', ['one_time', 'monthly', 'yearly', 'custom'])->default('one_time');
            $table->enum('status', ['active', 'completed', 'cancelled'])->default('active');
            $table->timestamp('completed_at')->nullable();
            $table->date('snoozed_until')->nullable();
            $table->boolean('is_auto_generated')->default(false);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['related_type', 'related_id']);
            $table->index(['status', 'reminder_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reminders');
    }
};
