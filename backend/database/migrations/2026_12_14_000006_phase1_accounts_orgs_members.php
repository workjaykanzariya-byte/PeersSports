<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'handle')) {
                $table->string('handle', 60)->nullable()->unique()->after('email');
            }
            if (! Schema::hasColumn('users', 'athlete_id')) {
                $table->string('athlete_id', 20)->nullable()->unique()->after('handle');
            }
            if (! Schema::hasColumn('users', 'photo_url')) {
                $table->string('photo_url')->nullable()->after('athlete_id');
            }
            if (! Schema::hasColumn('users', 'google_id')) {
                $table->string('google_id')->nullable()->unique()->after('photo_url');
            }
        });

        Schema::table('organisations', function (Blueprint $table) {
            if (! Schema::hasColumn('organisations', 'type')) {
                $table->string('type', 50)->default('club')->after('slug');
            }
            if (! Schema::hasColumn('organisations', 'sports')) {
                $table->json('sports')->nullable()->after('sport_focus');
            }
            if (! Schema::hasColumn('organisations', 'banner_url')) {
                $table->string('banner_url')->nullable()->after('logo_url');
            }
            if (! Schema::hasColumn('organisations', 'contacts')) {
                $table->json('contacts')->nullable()->after('banner_url');
            }
            if (! Schema::hasColumn('organisations', 'social_links')) {
                $table->json('social_links')->nullable()->after('contacts');
            }
            if (! Schema::hasColumn('organisations', 'join_code')) {
                $table->string('join_code', 20)->nullable()->unique()->after('social_links');
            }
        });

        if (! Schema::hasTable('invitations')) {
            Schema::create('invitations', function (Blueprint $table) {
                $table->id();
                $table->foreignId('organisation_id')->constrained()->cascadeOnDelete();
                $table->foreignId('invited_by')->constrained('users')->cascadeOnDelete();
                $table->string('code', 32)->unique();
                $table->string('role', 30)->default('member');
                $table->timestamp('expires_at')->nullable();
                $table->unsignedInteger('max_uses')->nullable();
                $table->unsignedInteger('uses_count')->default(0);
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        // Additive-only rule: never drop columns or tables automatically.
    }
};
