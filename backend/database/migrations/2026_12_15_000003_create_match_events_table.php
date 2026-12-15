<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('match_events')) {
            Schema::create('match_events', function (Blueprint $table) {
                $table->id();
                $table->foreignId('match_id')->constrained('fixture_matches')->cascadeOnDelete();
                $table->unsignedInteger('seq');
                $table->string('type', 40);
                $table->json('payload')->nullable();
                $table->string('client_event_id', 120)->unique();
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
                $table->index(['match_id', 'seq']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('match_events');
    }
};
