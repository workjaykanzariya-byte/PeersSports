<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('player_stats')) {
            Schema::create('player_stats', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                $table->string('sport', 40);
                $table->unsignedInteger('matches')->default(0);
                $table->unsignedInteger('wins')->default(0);
                $table->unsignedInteger('runs')->default(0);
                $table->unsignedInteger('wickets')->default(0);
                $table->unsignedInteger('goals')->default(0);
                $table->json('extra')->nullable();
                $table->timestamps();
                $table->unique(['user_id', 'sport']);
            });
        }

        if (Schema::hasTable('team_members') && ! Schema::hasColumn('team_members', 'user_id')) {
            Schema::table('team_members', function (Blueprint $table) {
                $table->unsignedBigInteger('user_id')->nullable();
            });
        }
        if (Schema::hasTable('team_members') && ! Schema::hasColumn('team_members', 'athlete_id')) {
            Schema::table('team_members', function (Blueprint $table) {
                $table->string('athlete_id', 20)->nullable();
            });
        }

        if (Schema::hasTable('team_members') && Schema::hasColumn('team_members', 'athlete_id')) {
            DB::statement(
                'UPDATE team_members SET user_id = (SELECT id FROM users WHERE users.athlete_id = team_members.athlete_id LIMIT 1) WHERE user_id IS NULL AND athlete_id IS NOT NULL'
            );
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('player_stats');
    }
};
