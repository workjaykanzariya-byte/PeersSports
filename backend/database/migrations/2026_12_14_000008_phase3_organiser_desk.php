<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('tournament_groups')) {
            Schema::create('tournament_groups', function (Blueprint $table) {
                $table->id();
                $table->foreignId('tournament_id')->constrained()->cascadeOnDelete();
                $table->foreignId('category_id')->nullable()->constrained('tournament_categories')->nullOnDelete();
                $table->string('name', 80);
                $table->unsignedInteger('qualifiers_count')->default(2);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('teams')) {
            Schema::create('teams', function (Blueprint $table) {
                $table->id();
                $table->foreignId('tournament_id')->constrained()->cascadeOnDelete();
                $table->foreignId('category_id')->nullable()->constrained('tournament_categories')->nullOnDelete();
                $table->foreignId('group_id')->nullable()->constrained('tournament_groups')->nullOnDelete();
                $table->string('name', 140);
                $table->string('short_code', 16)->nullable();
                $table->string('city_or_club', 140)->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('team_members')) {
            Schema::create('team_members', function (Blueprint $table) {
                $table->id();
                $table->foreignId('team_id')->constrained('teams')->cascadeOnDelete();
                $table->string('name', 140);
                $table->string('athlete_id', 20)->nullable();
                $table->string('role', 60)->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('registration_pass_types')) {
            Schema::create('registration_pass_types', function (Blueprint $table) {
                $table->id();
                $table->foreignId('tournament_id')->constrained()->cascadeOnDelete();
                $table->string('name', 80);
                $table->string('type', 30)->default('team'); // team, visitor, vip
                $table->unsignedInteger('capacity')->nullable();
                $table->unsignedInteger('fee')->default(0);
                $table->dateTime('opens_at')->nullable();
                $table->dateTime('closes_at')->nullable();
                $table->boolean('auto_approve')->default(false);
                $table->boolean('email_confirmation')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('courts')) {
            Schema::create('courts', function (Blueprint $table) {
                $table->id();
                $table->foreignId('tournament_id')->constrained()->cascadeOnDelete();
                $table->string('name', 80);
                $table->string('area_label', 80)->nullable();
                $table->unsignedInteger('sort_order')->default(0);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('schedule_settings')) {
            Schema::create('schedule_settings', function (Blueprint $table) {
                $table->id();
                $table->foreignId('tournament_id')->unique()->constrained()->cascadeOnDelete();
                $table->string('venue')->nullable();
                $table->unsignedInteger('match_length_minutes')->default(45);
                $table->unsignedInteger('parallel_matches')->default(2);
                $table->json('playing_days')->nullable();
                $table->json('breaks')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        // Additive-only rule.
    }
};
