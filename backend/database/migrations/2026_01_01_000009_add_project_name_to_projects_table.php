<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('projects', 'project_name')) {
            Schema::table('projects', function (Blueprint $table) {
                $table->string('project_name')->nullable()->after('staff_id');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('projects', 'project_name')) {
            Schema::table('projects', function (Blueprint $table) {
                $table->dropColumn('project_name');
            });
        }
    }
};
