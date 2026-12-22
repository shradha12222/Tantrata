<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('project_services', 'staff_id')) {
            Schema::table('project_services', function (Blueprint $table) {
                $table->foreignId('staff_id')->nullable()->after('service_id')->constrained('users')->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('project_services', 'staff_id')) {
            Schema::table('project_services', function (Blueprint $table) {
                $table->dropConstrainedForeignId('staff_id');
            });
        }
    }
};
