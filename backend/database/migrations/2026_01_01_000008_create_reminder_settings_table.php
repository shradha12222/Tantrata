<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('reminder_settings');
        Schema::create('reminder_settings', function (Blueprint $table) {
            $table->id();
            $table->string('billing_type')->unique(); // monthly, yearly, biennial, custom
            $table->unsignedInteger('reminder_days')->default(5);
            $table->json('stages')->nullable(); // e.g. [10, 5, 1, 0]
            $table->boolean('notification_enabled')->default(true);
            $table->boolean('in_app_enabled')->default(true);
            $table->boolean('email_enabled')->default(false);
            $table->boolean('repeat_enabled')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reminder_settings');
    }
};
