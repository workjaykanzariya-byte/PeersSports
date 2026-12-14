<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tournaments', function (Blueprint $table) {
            if (! Schema::hasColumn('tournaments', 'accept_registrations')) {
                $table->boolean('accept_registrations')->default(true)->after('status');
            }
            if (! Schema::hasColumn('tournaments', 'registration_opens_at')) {
                $table->dateTime('registration_opens_at')->nullable()->after('accept_registrations');
            }
            if (! Schema::hasColumn('tournaments', 'squad_size')) {
                $table->unsignedInteger('squad_size')->nullable()->after('registration_deadline');
            }
            if (! Schema::hasColumn('tournaments', 'custom_questions')) {
                $table->json('custom_questions')->nullable()->after('squad_size');
            }
            if (! Schema::hasColumn('tournaments', 'country')) {
                $table->string('country', 80)->default('India')->after('city');
            }
            if (! Schema::hasColumn('tournaments', 'map_url')) {
                $table->string('map_url', 500)->nullable()->after('venue');
            }
            if (! Schema::hasColumn('tournaments', 'currency')) {
                $table->string('currency', 10)->default('INR')->after('map_url');
            }
            if (! Schema::hasColumn('tournaments', 'fee_note')) {
                $table->string('fee_note', 500)->nullable()->after('currency');
            }
            if (! Schema::hasColumn('tournaments', 'prize_pool')) {
                $table->string('prize_pool', 255)->nullable()->after('fee_note');
            }
            if (! Schema::hasColumn('tournaments', 'payment_method')) {
                $table->string('payment_method', 40)->default('free')->after('prize_pool');
            }
            if (! Schema::hasColumn('tournaments', 'payment_notes')) {
                $table->text('payment_notes')->nullable()->after('payment_method');
            }
            if (! Schema::hasColumn('tournaments', 'rulebook_url')) {
                $table->string('rulebook_url', 500)->nullable()->after('rules');
            }
            if (! Schema::hasColumn('tournaments', 'whatsapp_url')) {
                $table->string('whatsapp_url', 500)->nullable()->after('rulebook_url');
            }
            if (! Schema::hasColumn('tournaments', 'contact')) {
                $table->string('contact', 255)->nullable()->after('whatsapp_url');
            }
        });

        Schema::table('registrations', function (Blueprint $table) {
            if (! Schema::hasColumn('registrations', 'pass_type')) {
                $table->string('pass_type', 40)->default('team')->after('roster');
            }
            if (! Schema::hasColumn('registrations', 'pass_code')) {
                $table->string('pass_code', 32)->nullable()->unique()->after('pass_type');
            }
            if (! Schema::hasColumn('registrations', 'checked_in_at')) {
                $table->timestamp('checked_in_at')->nullable()->after('pass_code');
            }
            if (! Schema::hasColumn('registrations', 'answers')) {
                $table->json('answers')->nullable()->after('checked_in_at');
            }
            if (! Schema::hasColumn('registrations', 'payment_proof_url')) {
                $table->string('payment_proof_url', 500)->nullable()->after('answers');
            }
        });
    }

    public function down(): void
    {
        // Additive-only rule.
    }
};
