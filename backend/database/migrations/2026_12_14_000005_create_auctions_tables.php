<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('auctions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organizer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('tournament_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('sport', 40)->index();
            $table->string('status', 30)->default('upcoming')->index(); // upcoming, live, paused, completed
            $table->string('city', 100);
            $table->string('venue')->nullable();
            $table->dateTime('starts_at');
            $table->unsignedBigInteger('team_purse')->default(1000000);
            $table->unsignedInteger('min_squad_size')->default(11);
            $table->unsignedInteger('max_squad_size')->default(18);
            $table->unsignedInteger('bid_timer_seconds')->default(20);
            $table->unsignedInteger('registration_fee')->default(0); // INR via Razorpay
            $table->json('increment_slabs')->nullable();
            $table->unsignedBigInteger('current_player_id')->nullable();
            $table->unsignedBigInteger('current_bid')->nullable();
            $table->unsignedBigInteger('leading_team_id')->nullable();
            $table->timestamp('timer_ends_at')->nullable();
            $table->timestamps();
        });

        Schema::create('auction_teams', function (Blueprint $table) {
            $table->id();
            $table->foreignId('auction_id')->constrained()->cascadeOnDelete();
            $table->foreignId('owner_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name');
            $table->string('short_code', 10);
            $table->string('color_hex', 20)->default('#1D4ED8');
            $table->string('logo_url')->nullable();
            $table->unsignedBigInteger('initial_purse');
            $table->unsignedBigInteger('remaining_purse');
            $table->unsignedInteger('players_count')->default(0);
            $table->timestamps();
        });

        Schema::create('auction_players', function (Blueprint $table) {
            $table->id();
            $table->foreignId('auction_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('photo_url')->nullable();
            $table->string('role', 60);
            $table->string('city', 100)->nullable();
            $table->unsignedInteger('age')->nullable();
            $table->string('category_set', 40)->default('Set A');
            $table->unsignedBigInteger('base_price')->default(10000);
            $table->unsignedBigInteger('sold_price')->nullable();
            $table->foreignId('sold_team_id')->nullable()->constrained('auction_teams')->nullOnDelete();
            $table->string('status', 30)->default('pending')->index(); // pending, live, sold, unsold, retained
            $table->boolean('approved')->default(true);
            $table->string('payment_status', 30)->default('free'); // free, unpaid, paid
            $table->json('stats')->nullable();
            $table->timestamps();
        });

        Schema::create('auction_bids', function (Blueprint $table) {
            $table->id();
            $table->foreignId('auction_id')->constrained()->cascadeOnDelete();
            $table->foreignId('auction_player_id')->constrained()->cascadeOnDelete();
            $table->foreignId('auction_team_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedBigInteger('amount');
            $table->string('idempotency_key', 100)->nullable()->unique();
            $table->timestamps();
        });

        Schema::create('auction_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('auction_id')->constrained()->cascadeOnDelete();
            $table->foreignId('actor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('event_type', 50); // bid, sold, unsold, undo, pause, resume, next_player, reset
            $table->json('payload')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('auction_events');
        Schema::dropIfExists('auction_bids');
        Schema::dropIfExists('auction_players');
        Schema::dropIfExists('auction_teams');
        Schema::dropIfExists('auctions');
    }
};
