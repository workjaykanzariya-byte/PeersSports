<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        DB::unprepared(<<<'SQL'
ALTER TABLE schedule_settings ADD COLUMN IF NOT EXISTS playing_days JSONB NULL;
ALTER TABLE schedule_settings ADD COLUMN IF NOT EXISTS breaks JSONB NULL;
ALTER TABLE registration_pass_types ADD COLUMN IF NOT EXISTS opens_at TIMESTAMP NULL;
ALTER TABLE registration_pass_types ADD COLUMN IF NOT EXISTS closes_at TIMESTAMP NULL;
SQL);
    }

    public function down(): void
    {
        // Non-destructive
    }
};
