<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('overlay_settings')) {
            Schema::create('overlay_settings', function (Blueprint $table) {
                $table->id();
                $table->foreignId('tournament_id')->unique()->constrained()->cascadeOnDelete();
                $table->string('cricket_style', 30)->default('classic'); // classic, broadcast, minimal
                $table->string('primary_color', 20)->default('#1D4ED8');
                $table->string('accent_color', 20)->default('#E11D48');
                $table->string('position', 30)->default('bottom-left');
                $table->unsignedInteger('stream_delay_seconds')->default(0);
                $table->json('sponsors')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('auction_conductors')) {
            Schema::create('auction_conductors', function (Blueprint $table) {
                $table->id();
                $table->foreignId('auction_id')->constrained()->cascadeOnDelete();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->string('role', 40)->default('auctioneer');
                $table->timestamps();
                $table->unique(['auction_id', 'user_id']);
            });
        }
    }

    public function down(): void
    {
        // Additive-only rule.
    }
};
