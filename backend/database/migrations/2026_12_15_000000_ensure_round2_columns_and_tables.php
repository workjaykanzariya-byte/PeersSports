<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() !== 'sqlite') {
            return;
        }

        if (! Schema::hasColumn('users', 'handle')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('handle', 60)->nullable();
                $table->string('athlete_id', 20)->nullable();
                $table->string('photo_url', 500)->nullable();
                $table->string('google_id', 120)->nullable();
            });
        }

        if (! Schema::hasColumn('organisations', 'type')) {
            Schema::table('organisations', function (Blueprint $table) {
                $table->string('type', 50)->default('club');
                $table->json('sports')->nullable();
                $table->string('banner_url', 500)->nullable();
                $table->json('contacts')->nullable();
                $table->json('social_links')->nullable();
                $table->string('join_code', 16)->nullable();
            });
        }

        if (! Schema::hasColumn('tournaments', 'accept_registrations')) {
            Schema::table('tournaments', function (Blueprint $table) {
                $table->boolean('accept_registrations')->default(true);
                $table->timestamp('registration_opens_at')->nullable();
                $table->integer('squad_size')->nullable();
                $table->json('custom_questions')->nullable();
                $table->string('country', 80)->default('India');
                $table->string('map_url', 500)->nullable();
                $table->string('currency', 10)->default('INR');
                $table->string('fee_note', 500)->nullable();
                $table->string('prize_pool', 255)->nullable();
                $table->string('payment_method', 30)->default('free');
                $table->text('payment_notes')->nullable();
                $table->json('posters')->nullable();
                $table->string('rulebook_url', 500)->nullable();
                $table->string('whatsapp_url', 500)->nullable();
                $table->string('contact', 255)->nullable();
                $table->boolean('auto_approve')->default(false);
                $table->boolean('email_on_submit')->default(true);
                $table->boolean('qr_pass_on_approval')->default(true);
                $table->boolean('email_on_rejection')->default(true);
                $table->text('approval_note')->nullable();
            });
        }

        if (! Schema::hasColumn('auctions', 'organisation_id')) {
            Schema::table('auctions', function (Blueprint $table) {
                $table->unsignedBigInteger('organisation_id')->nullable();
            });
        }

        if (! Schema::hasColumn('registrations', 'pass_type')) {
            Schema::table('registrations', function (Blueprint $table) {
                $table->string('pass_type', 40)->default('team');
                $table->string('pass_code', 24)->nullable();
                $table->timestamp('checked_in_at')->nullable();
                $table->json('answers')->nullable();
                $table->string('payment_proof_url', 500)->nullable();
            });
        }

        foreach (['auction_conductors', 'registration_pass_types', 'device_tokens', 'tournament_groups', 'teams', 'team_members', 'courts', 'schedule_settings', 'overlay_settings'] as $tbl) {
            if (! Schema::hasTable($tbl)) {
                match ($tbl) {
                    'auction_conductors' => Schema::create('auction_conductors', function (Blueprint $t) {
                        $t->id();
                        $t->unsignedBigInteger('auction_id');
                        $t->unsignedBigInteger('user_id');
                        $t->string('role', 30)->default('conductor');
                        $t->timestamps();
                    }),
                    'registration_pass_types' => Schema::create('registration_pass_types', function (Blueprint $t) {
                        $t->id();
                        $t->unsignedBigInteger('tournament_id');
                        $t->string('name', 80);
                        $t->string('type', 20);
                        $t->boolean('enabled')->default(true);
                        $t->integer('capacity')->nullable();
                        $t->timestamp('opens_at')->nullable();
                        $t->timestamp('closes_at')->nullable();
                        $t->integer('fee')->default(0);
                        $t->string('fee_text', 100)->nullable();
                        $t->boolean('includes_food')->default(false);
                        $t->boolean('auto_approve')->default(false);
                        $t->boolean('email_confirmation')->default(true);
                        $t->timestamps();
                    }),
                    'device_tokens' => Schema::create('device_tokens', function (Blueprint $t) {
                        $t->id();
                        $t->unsignedBigInteger('user_id');
                        $t->string('token', 512)->unique();
                        $t->string('platform', 20)->default('android');
                        $t->string('device_name', 120)->nullable();
                        $t->string('app_version', 40)->nullable();
                        $t->timestamp('last_seen_at')->nullable();
                        $t->timestamps();
                    }),
                    'tournament_groups' => Schema::create('tournament_groups', function (Blueprint $t) {
                        $t->id();
                        $t->unsignedBigInteger('tournament_id');
                        $t->string('name', 80);
                        $t->integer('qualifiers_count')->default(2);
                        $t->timestamps();
                    }),
                    'teams' => Schema::create('teams', function (Blueprint $t) {
                        $t->id();
                        $t->unsignedBigInteger('tournament_id');
                        $t->unsignedBigInteger('group_id')->nullable();
                        $t->string('name', 140);
                        $t->string('short_code', 16)->nullable();
                        $t->string('city_or_club', 140)->nullable();
                        $t->timestamps();
                    }),
                    'team_members' => Schema::create('team_members', function (Blueprint $t) {
                        $t->id();
                        $t->unsignedBigInteger('team_id');
                        $t->unsignedBigInteger('user_id')->nullable();
                        $t->string('name', 140);
                        $t->string('role', 60)->nullable();
                        $t->timestamps();
                    }),
                    'courts' => Schema::create('courts', function (Blueprint $t) {
                        $t->id();
                        $t->unsignedBigInteger('tournament_id');
                        $t->string('name', 80);
                        $t->integer('sort_order')->default(0);
                        $t->timestamps();
                    }),
                    'schedule_settings' => Schema::create('schedule_settings', function (Blueprint $t) {
                        $t->id();
                        $t->unsignedBigInteger('tournament_id')->unique();
                        $t->string('venue', 255)->nullable();
                        $t->integer('match_length_minutes')->default(45);
                        $t->integer('parallel_matches')->default(2);
                        $t->json('playing_days')->nullable();
                        $t->json('breaks')->nullable();
                        $t->timestamps();
                    }),
                    'overlay_settings' => Schema::create('overlay_settings', function (Blueprint $t) {
                        $t->id();
                        $t->unsignedBigInteger('tournament_id')->unique();
                        $t->string('source', 30)->default('score_ticker');
                        $t->string('cricket_style', 30)->default('classic');
                        $t->string('primary_color', 20)->default('#1D4ED8');
                        $t->string('secondary_color', 20)->default('#0F172A');
                        $t->string('accent_color', 20)->default('#E11D48');
                        $t->string('text_color', 20)->default('#FFFFFF');
                        $t->string('score_color', 20)->default('#38BDF8');
                        $t->string('position', 30)->default('bottom');
                        $t->integer('stream_delay_seconds')->default(0);
                        $t->json('sponsors')->nullable();
                        $t->boolean('cricket_splash')->default(false);
                        $t->boolean('show_tournament_logo')->default(true);
                        $t->boolean('show_team_logos')->default(true);
                        $t->boolean('show_commentary')->default(false);
                        $t->boolean('show_live_badge')->default(true);
                        $t->boolean('show_powered_by')->default(true);
                        $t->boolean('show_player_intro')->default(false);
                        $t->timestamps();
                    }),
                };
            }
        }
    }

    public function down(): void
    {
        //
    }
};
