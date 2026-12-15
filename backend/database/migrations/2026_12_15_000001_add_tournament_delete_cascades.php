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

        // Ensure deleting a tournament cascades cleanly to auctions, matches, registrations, and overlay settings.
        DB::unprepared(<<<'SQL'
ALTER TABLE auctions DROP CONSTRAINT IF EXISTS auctions_tournament_id_foreign;
ALTER TABLE auctions DROP CONSTRAINT IF EXISTS auctions_tournament_id_fkey;
ALTER TABLE auctions
  ADD CONSTRAINT auctions_tournament_id_fkey
  FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE;

ALTER TABLE fixture_matches DROP CONSTRAINT IF EXISTS fixture_matches_tournament_id_foreign;
ALTER TABLE fixture_matches DROP CONSTRAINT IF EXISTS fixture_matches_tournament_id_fkey;
ALTER TABLE fixture_matches
  ADD CONSTRAINT fixture_matches_tournament_id_fkey
  FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE;

ALTER TABLE registrations DROP CONSTRAINT IF EXISTS registrations_tournament_id_foreign;
ALTER TABLE registrations DROP CONSTRAINT IF EXISTS registrations_tournament_id_fkey;
ALTER TABLE registrations
  ADD CONSTRAINT registrations_tournament_id_fkey
  FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE;

ALTER TABLE overlay_settings DROP CONSTRAINT IF EXISTS overlay_settings_tournament_id_foreign;
ALTER TABLE overlay_settings DROP CONSTRAINT IF EXISTS overlay_settings_tournament_id_fkey;
ALTER TABLE overlay_settings
  ADD CONSTRAINT overlay_settings_tournament_id_fkey
  FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE;
SQL);
    }

    public function down(): void
    {
        // Non-destructive
    }
};
