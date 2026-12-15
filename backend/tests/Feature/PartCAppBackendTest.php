<?php

namespace Tests\Feature;

use App\Mail\PeersTransactionalMail;
use App\Models\CrewBooking;
use App\Models\CrewProfile;
use App\Models\FixtureMatch;
use App\Models\Organisation;
use App\Models\PlayerStat;
use App\Models\Registration;
use App\Models\Tournament;
use App\Models\User;
use App\Models\Venue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class PartCAppBackendTest extends TestCase
{
    use RefreshDatabase;

    public function test_broadcasting_auth_requires_sanctum_and_authorizes_user_channel(): void
    {
        $user = User::factory()->create(['handle' => 'bc1', 'athlete_id' => 'PS-BC0001']);
        $this->postJson('/broadcasting/auth', ['channel_name' => "private-user.{$user->id}"])
            ->assertStatus(401);

        $this->actingAs($user, 'sanctum')
            ->postJson('/broadcasting/auth', [
                'channel_name' => "private-user.{$user->id}",
                'socket_id' => '1234.5678',
            ])
            ->assertOk();
    }

    public function test_match_events_batch_idempotent_undo_and_knockout_advance(): void
    {
        $owner = User::factory()->create(['handle' => 'sc1', 'athlete_id' => 'PS-SC0001']);
        $outsider = User::factory()->create(['handle' => 'sc2', 'athlete_id' => 'PS-SC0002']);
        $org = Organisation::create([
            'owner_id' => $owner->id,
            'name' => 'Scoring Org',
            'slug' => 'scoring-org',
            'sport_focus' => 'Cricket',
            'city' => 'Mumbai',
        ]);
        $t = Tournament::create([
            'organisation_id' => $org->id,
            'created_by' => $owner->id,
            'title' => 'Cricket Cup',
            'slug' => 'cricket-cup',
            'sport' => 'cricket',
            'format' => 'knockout',
            'city' => 'Mumbai',
            'venue' => 'Turf',
            'start_date' => now()->addDay(),
            'end_date' => now()->addDays(2),
        ]);
        $cat = $t->categories()->create(['name' => 'Open', 'entry_type' => 'team', 'entry_fee' => 0]);

        $m1 = FixtureMatch::create([
            'tournament_id' => $t->id,
            'category_id' => $cat->id,
            'round_name' => 'Semi-Final',
            'match_number' => 1,
            'participant_a_name' => 'Team A',
            'participant_b_name' => 'Team B',
            'status' => 'scheduled',
        ]);
        $m2 = FixtureMatch::create([
            'tournament_id' => $t->id,
            'category_id' => $cat->id,
            'round_name' => 'Semi-Final',
            'match_number' => 2,
            'participant_a_name' => 'Team C',
            'participant_b_name' => 'Team D',
            'status' => 'completed',
            'score_a' => '120/4 (10.0)',
            'score_b' => '100/8 (10.0)',
            'winner_name' => 'Team C',
        ]);

        // Outsider forbidden
        $this->actingAs($outsider, 'sanctum')
            ->postJson("/api/v1/matches/{$m1->id}/events", [
                'events' => [['client_event_id' => 'e1', 'type' => 'ball', 'payload' => ['side' => 'a', 'runs' => 4]]],
            ])->assertStatus(403);

        // Scorer submits batch with duplicate client_event_id
        $this->actingAs($owner, 'sanctum')
            ->postJson("/api/v1/matches/{$m1->id}/events", [
                'events' => [
                    ['client_event_id' => 'e1', 'type' => 'ball', 'payload' => ['side' => 'a', 'runs' => 6]],
                    ['client_event_id' => 'e1', 'type' => 'ball', 'payload' => ['side' => 'a', 'runs' => 6]],
                    ['client_event_id' => 'e2', 'type' => 'match_end', 'payload' => ['winner_name' => 'Team A']],
                ],
            ])
            ->assertCreated()
            ->assertJsonPath('match.score_a', '6/0 (0.1)')
            ->assertJsonPath('match.status', 'completed')
            ->assertJsonPath('match.winner_name', 'Team A');

        // Knockout auto-generated Final
        $this->assertDatabaseHas('fixture_matches', [
            'tournament_id' => $t->id,
            'round_name' => 'Final',
            'participant_a_name' => 'Team A',
            'participant_b_name' => 'Team C',
        ]);

        // Standings & GET events
        $this->getJson("/api/v1/matches/{$m1->id}/events?after_seq=1")
            ->assertOk()
            ->assertJsonCount(1, 'events');

        $this->getJson("/api/v1/tournaments/{$t->slug}/standings")
            ->assertOk()
            ->assertJsonPath('data.0.category_name', 'Open');

        // Undo last event reverts match_end back to live
        $this->actingAs($owner, 'sanctum')
            ->postJson("/api/v1/matches/{$m1->id}/events/undo")
            ->assertOk()
            ->assertJsonPath('match.status', 'live');
    }

    public function test_notifications_and_emails_and_certificates_and_crew_and_stats_and_pagination(): void
    {
        Mail::fake();

        $owner = User::factory()->create(['handle' => 'own9', 'athlete_id' => 'PS-OWN009']);
        $player = User::factory()->create(['handle' => 'ply9', 'athlete_id' => 'PS-PLY009']);
        $crewUser = User::factory()->create(['handle' => 'crw9', 'athlete_id' => 'PS-CRW009']);

        $org = Organisation::create([
            'owner_id' => $owner->id,
            'name' => 'Full Flow Org',
            'slug' => 'full-flow-org',
            'sport_focus' => 'Badminton',
            'city' => 'Delhi',
        ]);
        $t = Tournament::create([
            'organisation_id' => $org->id,
            'created_by' => $owner->id,
            'title' => 'Flow Open',
            'slug' => 'flow-open',
            'sport' => 'badminton',
            'format' => 'knockout',
            'city' => 'Delhi',
            'venue' => 'Hall',
            'start_date' => now()->addDays(3),
            'end_date' => now()->addDays(4),
            'payment_method' => 'upi',
            'email_on_submit' => true,
            'qr_pass_on_approval' => true,
        ]);
        $cat = $t->categories()->create(['name' => 'Singles', 'entry_type' => 'individual', 'entry_fee' => 300]);

        // Registration sends email
        $regRes = $this->actingAs($player, 'sanctum')
            ->postJson("/api/v1/tournaments/{$t->slug}/register", [
                'category_id' => $cat->id,
                'participant_name' => $player->name,
                'email' => $player->email,
                'phone' => '9876500000',
            ])->assertCreated();
        $regId = $regRes->json('data.id');

        // Approval sends email + notification
        $this->actingAs($owner, 'sanctum')
            ->postJson("/api/v1/tournaments/{$t->slug}/manage/registrations/{$regId}", ['action' => 'approve'])
            ->assertOk();

        Mail::assertSent(PeersTransactionalMail::class, 2);

        $this->actingAs($player, 'sanctum')
            ->getJson('/api/v1/notifications')
            ->assertOk()
            ->assertJsonPath('unread_count', 1);

        $this->actingAs($player, 'sanctum')
            ->postJson('/api/v1/notifications/read-all')
            ->assertOk();

        // Issue certificate & read my certificates
        $this->actingAs($owner, 'sanctum')
            ->postJson("/api/v1/tournaments/{$t->slug}/manage/certificates", [
                'registration_id' => $regId,
                'achievement' => 'Champion',
            ])->assertCreated();

        $this->actingAs($player, 'sanctum')
            ->getJson('/api/v1/my/certificates')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // Crew booking flow & phone reveal after accept
        $crewProfile = CrewProfile::create([
            'user_id' => $crewUser->id,
            'name' => 'Ravi Scorer',
            'role' => 'scorer',
            'sports' => ['cricket'],
            'city' => 'Delhi',
            'experience_years' => 4,
            'day_rate_inr' => 1500,
            'availability' => 'weekends',
            'contact_phone' => '+919999988888',
            'approved' => true,
        ]);
        $booking = CrewBooking::create([
            'crew_profile_id' => $crewProfile->id,
            'organizer_id' => $owner->id,
            'event_date' => now()->addDays(5)->toDateString(),
            'status' => 'pending',
        ]);

        // Phone hidden before accept
        $this->actingAs($owner, 'sanctum')
            ->getJson('/api/v1/my/crew-bookings')
            ->assertOk()
            ->assertJsonPath('data.0.crew_phone', null);

        // Crew accepts -> phone revealed
        $this->actingAs($crewUser, 'sanctum')
            ->postJson("/api/v1/crew-bookings/{$booking->id}/accept")
            ->assertOk()
            ->assertJsonPath('data.status', 'accepted')
            ->assertJsonPath('data.crew_phone', '+919999988888');

        // App config & player stats & pagination
        $this->getJson('/api/v1/app-config')
            ->assertOk()
            ->assertJsonPath('data.online_payments_enabled', false);

        PlayerStat::create([
            'user_id' => $player->id,
            'sport' => 'badminton',
            'matches' => 10,
            'wins' => 8,
        ]);
        $this->getJson("/api/v1/users/{$player->id}/stats")
            ->assertOk()
            ->assertJsonPath('stats.0.wins', 8);

        Venue::create([
            'name' => 'Arena 1',
            'sports' => ['badminton'],
            'city' => 'Delhi',
            'address' => 'CP',
            'hourly_rate_inr' => 800,
        ]);
        $this->getJson('/api/v1/venues?page=1&per_page=1')
            ->assertOk()
            ->assertJsonStructure(['data', 'meta' => ['current_page', 'per_page', 'total', 'last_page']]);
    }
}
