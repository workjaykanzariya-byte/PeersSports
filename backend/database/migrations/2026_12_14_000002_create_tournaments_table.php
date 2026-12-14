<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tournaments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organisation_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('sport', 40)->index();
            $table->string('format', 40)->default('knockout'); // knockout, round_robin, group_knockout
            $table->string('status', 30)->default('upcoming')->index(); // live, upcoming, recent, draft
            $table->string('city', 100)->index();
            $table->string('venue');
            $table->date('start_date');
            $table->date('end_date');
            $table->dateTime('registration_deadline')->nullable();
            $table->text('description')->nullable();
            $table->text('rules')->nullable();
            $table->string('cover_url')->nullable();
            $table->timestamps();
        });

        Schema::create('tournament_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tournament_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('entry_type', 20)->default('individual'); // individual, doubles, team
            $table->unsignedInteger('entry_fee')->default(0); // INR
            $table->unsignedInteger('max_entries')->nullable();
            $table->string('age_group', 50)->nullable();
            $table->string('gender', 30)->nullable();
            $table->timestamps();
        });

        Schema::create('registrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tournament_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('tournament_categories')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('participant_name');
            $table->string('partner_name')->nullable();
            $table->string('team_name')->nullable();
            $table->string('email');
            $table->string('phone', 30);
            $table->json('roster')->nullable();
            $table->string('status', 30)->default('pending_payment')->index(); // pending_payment, confirmed, cancelled
            $table->string('payment_status', 30)->default('unpaid')->index(); // unpaid, paid, free, refunded
            $table->unsignedInteger('amount_inr')->default(0);
            $table->timestamps();
        });

        Schema::create('fixture_matches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tournament_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('tournament_categories')->cascadeOnDelete();
            $table->string('round_name', 60);
            $table->unsignedInteger('match_number')->default(1);
            $table->string('court_name', 60)->nullable();
            $table->dateTime('scheduled_at')->nullable()->index();
            $table->string('participant_a_name');
            $table->string('participant_b_name');
            $table->string('score_a', 60)->nullable();
            $table->string('score_b', 60)->nullable();
            $table->json('score_payload')->nullable();
            $table->string('winner_name')->nullable();
            $table->string('status', 30)->default('scheduled')->index(); // scheduled, live, completed
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fixture_matches');
        Schema::dropIfExists('registrations');
        Schema::dropIfExists('tournament_categories');
        Schema::dropIfExists('tournaments');
    }
};
