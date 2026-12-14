<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('crew_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('role', 30)->index(); // scorer, umpire, commentator, streamer
            $table->json('sports');
            $table->string('city', 100)->index();
            $table->unsignedInteger('experience_years')->default(1);
            $table->unsignedInteger('day_rate_inr')->default(1500);
            $table->string('availability')->default('Weekends');
            $table->string('contact_phone', 30);
            $table->text('bio')->nullable();
            $table->boolean('approved')->default(false)->index();
            $table->timestamps();
        });

        Schema::create('crew_bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('crew_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('organizer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('tournament_id')->nullable()->constrained()->nullOnDelete();
            $table->date('event_date');
            $table->text('message')->nullable();
            $table->string('status', 30)->default('pending'); // pending, accepted, declined
            $table->timestamps();
        });

        Schema::create('play_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('host_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('sport', 40)->index();
            $table->string('city', 100);
            $table->string('venue');
            $table->dateTime('starts_at');
            $table->unsignedInteger('max_players')->default(12);
            $table->string('skill_level', 40)->default('Open');
            $table->timestamps();
        });

        Schema::create('faqs', function (Blueprint $table) {
            $table->id();
            $table->string('category', 60)->index();
            $table->string('question');
            $table->text('answer');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('type', 20)->default('contact'); // demo, contact
            $table->string('name');
            $table->string('email');
            $table->string('phone', 30)->nullable();
            $table->string('organisation')->nullable();
            $table->string('sport')->nullable();
            $table->text('message')->nullable();
            $table->string('status', 20)->default('new');
            $table->timestamps();
        });

        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tournament_id')->constrained()->cascadeOnDelete();
            $table->foreignId('registration_id')->nullable()->constrained()->nullOnDelete();
            $table->string('recipient_name');
            $table->string('achievement')->default('Participant');
            $table->string('verification_code')->unique();
            $table->timestamp('issued_at');
            $table->timestamps();
        });

        Schema::create('academies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organisation_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('sport', 40);
            $table->string('city', 100);
            $table->json('batches')->nullable();
            $table->timestamps();
        });

        Schema::create('venues', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organisation_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('city', 100);
            $table->string('address');
            $table->json('sports');
            $table->unsignedInteger('hourly_rate_inr')->default(800);
            $table->timestamps();
        });

        Schema::create('venue_bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('venue_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('court_name', 60);
            $table->date('booking_date');
            $table->string('time_slot', 40);
            $table->unsignedInteger('amount_inr');
            $table->string('payment_status', 30)->default('unpaid');
            $table->string('status', 30)->default('pending');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('venue_bookings');
        Schema::dropIfExists('venues');
        Schema::dropIfExists('academies');
        Schema::dropIfExists('certificates');
        Schema::dropIfExists('inquiries');
        Schema::dropIfExists('faqs');
        Schema::dropIfExists('play_sessions');
        Schema::dropIfExists('crew_bookings');
        Schema::dropIfExists('crew_profiles');
    }
};
