<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->date('start_date')->nullable()->after('project_name');
            $table->date('end_date')->nullable()->after('start_date');
            $table->string('domain_name')->nullable()->after('end_date');
            $table->date('domain_expiry')->nullable()->after('domain_name');
            $table->string('hosting_provider')->nullable()->after('domain_expiry');
            $table->date('hosting_expiry')->nullable()->after('hosting_provider');
            $table->text('project_notes')->nullable()->after('hosting_expiry');
        });
    }

    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn([
                'start_date', 'end_date', 'domain_name',
                'domain_expiry', 'hosting_provider', 'hosting_expiry', 'project_notes'
            ]);
        });
    }
};
