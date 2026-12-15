<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\Organisation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PartBBugFixesTest extends TestCase
{
    use RefreshDatabase;

    public function test_bug1_org_admin_can_control_auction_without_hasRole_error(): void
    {
        $owner = User::factory()->create(['handle' => 'own1', 'athlete_id' => 'PS-OWN001']);
        $admin = User::factory()->create(['handle' => 'adm1', 'athlete_id' => 'PS-ADM001']);
        $outsider = User::factory()->create(['handle' => 'out1', 'athlete_id' => 'PS-OUT001']);

        $org = Organisation::create([
            'owner_id' => $owner->id,
            'name' => 'Test Org',
            'slug' => 'test-org',
            'sport_focus' => 'Cricket',
            'city' => 'Mumbai',
        ]);
        DB::table('organisation_members')->insert([
            'organisation_id' => $org->id,
            'user_id' => $admin->id,
            'role' => 'admin',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $auction = Auction::create([
            'organisation_id' => $org->id,
            'organizer_id' => $owner->id,
            'title' => 'Org Auction',
            'slug' => 'org-auction',
            'sport' => 'cricket',
            'city' => 'Mumbai',
            'starts_at' => now(),
            'status' => 'live',
            'team_purse' => 1000000,
            'min_squad_size' => 5,
            'max_squad_size' => 15,
            'bid_timer_seconds' => 20,
        ]);

        $this->actingAs($outsider, 'sanctum')
            ->getJson("/api/v1/auctions/{$auction->slug}")
            ->assertOk()
            ->assertJsonPath('data.permissions.can_control', false);

        $this->actingAs($outsider, 'sanctum')
            ->postJson("/api/v1/auctions/{$auction->id}/toggle-pause")
            ->assertStatus(403);

        $this->actingAs($admin, 'sanctum')
            ->getJson("/api/v1/auctions/{$auction->slug}")
            ->assertOk()
            ->assertJsonPath('data.permissions.can_control', true);

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/v1/auctions/{$auction->id}/toggle-pause")
            ->assertOk()
            ->assertJsonPath('data.status', 'paused');
    }

    public function test_bug2_organisation_store_handles_omitted_sport_focus(): void
    {
        $user = User::factory()->create(['handle' => 'orguser', 'athlete_id' => 'PS-ORG001']);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/organisations', [
                'name' => 'No Focus Club',
                'city' => 'Pune',
            ])
            ->assertCreated()
            ->assertJsonPath('data.sport_focus', 'Multi-Sport');
    }

    public function test_bug3_payment_order_checks_ownership_and_verify_never_downgrades_paid(): void
    {
        $owner = User::factory()->create(['handle' => 'pay1', 'athlete_id' => 'PS-PAY001']);
        $other = User::factory()->create(['handle' => 'pay2', 'athlete_id' => 'PS-PAY002']);

        $org = Organisation::create([
            'owner_id' => $owner->id,
            'name' => 'Pay Org',
            'slug' => 'pay-org',
            'sport_focus' => 'Cricket',
            'city' => 'Mumbai',
        ]);
        $t = \App\Models\Tournament::create([
            'organisation_id' => $org->id,
            'created_by' => $owner->id,
            'title' => 'Pay Cup',
            'slug' => 'pay-cup',
            'sport' => 'cricket',
            'format' => 'knockout',
            'city' => 'Mumbai',
            'venue' => 'Ground',
            'start_date' => now()->addDays(5),
            'end_date' => now()->addDays(6),
            'payment_method' => 'upi',
        ]);
        $cat = $t->categories()->create(['name' => 'Open', 'entry_type' => 'individual', 'entry_fee' => 500]);
        $reg = \App\Models\Registration::create([
            'tournament_id' => $t->id,
            'category_id' => $cat->id,
            'user_id' => $owner->id,
            'participant_name' => $owner->name,
            'email' => $owner->email,
            'phone' => '9999999999',
            'amount_inr' => 500,
        ]);

        // Different user cannot create order for owner's registration
        $this->actingAs($other, 'sanctum')
            ->postJson('/api/v1/payments/razorpay/order', [
                'payable_type' => 'registration',
                'payable_id' => $reg->id,
            ])
            ->assertStatus(403);

        // Paid payment is never downgraded to failed on bad verify call
        $payment = \App\Models\Payment::create([
            'payable_type' => \App\Models\Registration::class,
            'payable_id' => $reg->id,
            'user_id' => $owner->id,
            'provider' => 'razorpay',
            'razorpay_order_id' => 'order_paid_1',
            'amount_paise' => 50000,
            'currency' => 'INR',
            'status' => 'paid',
            'receipt' => 'rcpt_1',
        ]);

        $this->postJson('/api/v1/payments/razorpay/verify', [
            'razorpay_order_id' => 'order_paid_1',
            'razorpay_payment_id' => 'pay_x',
            'razorpay_signature' => 'bad_sig',
        ])->assertStatus(422);

        $this->assertDatabaseHas('payments', ['id' => $payment->id, 'status' => 'paid']);
    }

    public function test_bug4_certificate_pdf_normalizes_code_case(): void
    {
        $owner = User::factory()->create(['handle' => 'cert1', 'athlete_id' => 'PS-CRT001']);
        $org = Organisation::create([
            'owner_id' => $owner->id,
            'name' => 'Cert Org',
            'slug' => 'cert-org',
            'sport_focus' => 'Tennis',
            'city' => 'Delhi',
        ]);
        $t = \App\Models\Tournament::create([
            'organisation_id' => $org->id,
            'created_by' => $owner->id,
            'title' => 'Cert Open',
            'slug' => 'cert-open',
            'sport' => 'tennis',
            'format' => 'knockout',
            'city' => 'Delhi',
            'venue' => 'Club',
            'start_date' => now()->subDays(2),
            'end_date' => now()->subDay(),
        ]);
        \App\Models\Certificate::create([
            'tournament_id' => $t->id,
            'recipient_name' => 'Test Winner',
            'achievement' => 'Champion',
            'verification_code' => 'PS-DEMO-9999',
            'issued_at' => now(),
        ]);

        $this->get('/api/v1/certificates/ps-demo-9999/pdf')
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
    }

    public function test_bug5_venue_booking_rejects_past_dates_and_overlapping_slots(): void
    {
        $venue = \App\Models\Venue::create([
            'name' => 'Turf Arena',
            'sports' => ['football'],
            'city' => 'Mumbai',
            'address' => 'Andheri West',
            'hourly_rate_inr' => 1200,
        ]);

        // Past date rejected with 422
        $this->postJson("/api/v1/venues/{$venue->id}/book", [
            'court_name' => 'Turf 1',
            'booking_date' => now()->subDay()->toDateString(),
            'time_slot' => '18:00-19:00',
        ])->assertStatus(422);

        $futureDate = now()->addDays(2)->toDateString();

        // First booking succeeds
        $this->postJson("/api/v1/venues/{$venue->id}/book", [
            'court_name' => 'Turf 1',
            'booking_date' => $futureDate,
            'time_slot' => '18:00-19:00',
        ])->assertCreated();

        // Overlapping slot rejected with 422
        $this->postJson("/api/v1/venues/{$venue->id}/book", [
            'court_name' => 'Turf 1',
            'booking_date' => $futureDate,
            'time_slot' => '18:00-19:00',
        ])->assertStatus(422);
    }

    public function test_bug6_upload_controller_enforces_auth_and_file_validation(): void
    {
        \Illuminate\Support\Facades\Storage::fake('public');

        // Unauthenticated rejected
        $this->postJson('/api/v1/uploads')->assertStatus(401);

        $user = User::factory()->create(['handle' => 'up1', 'athlete_id' => 'PS-UPL001']);

        // Invalid extension rejected
        $badFile = \Illuminate\Http\UploadedFile::fake()->create('malware.exe', 10);
        $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/uploads', ['file' => $badFile])
            ->assertStatus(422);

        // Valid PDF upload succeeds
        $goodFile = \Illuminate\Http\UploadedFile::fake()->create('rulebook.pdf', 100, 'application/pdf');
        $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/uploads', ['file' => $goodFile, 'folder' => 'rulebooks'])
            ->assertCreated()
            ->assertJsonStructure(['url', 'path']);
    }

    public function test_bug7_auction_sold_and_next_player_validate_state(): void
    {
        $owner = User::factory()->create(['handle' => 'auc7', 'athlete_id' => 'PS-AUC007']);
        $auction = Auction::create([
            'organizer_id' => $owner->id,
            'title' => 'State Auction',
            'slug' => 'state-auction',
            'sport' => 'cricket',
            'city' => 'Surat',
            'starts_at' => now(),
            'status' => 'live',
            'team_purse' => 1000000,
            'min_squad_size' => 1,
            'max_squad_size' => 15,
            'bid_timer_seconds' => 20,
        ]);
        $team = \App\Models\AuctionTeam::create([
            'auction_id' => $auction->id,
            'owner_user_id' => $owner->id,
            'name' => 'Surat Royals',
            'short_code' => 'SUR',
            'initial_purse' => 1000000,
            'remaining_purse' => 1000000,
        ]);
        $p1 = \App\Models\AuctionPlayer::create([
            'auction_id' => $auction->id,
            'name' => 'Player One',
            'role' => 'Batter',
            'base_price' => 10000,
            'approved' => true,
            'status' => 'pending',
        ]);
        $p2 = \App\Models\AuctionPlayer::create([
            'auction_id' => $auction->id,
            'name' => 'Player Two',
            'role' => 'Bowler',
            'base_price' => 10000,
            'approved' => true,
            'status' => 'pending',
        ]);

        $this->actingAs($owner, 'sanctum');

        // Cannot markSold with no active player
        $this->postJson("/api/v1/auctions/{$auction->id}/sold")->assertStatus(422);

        // Put p1 live & place a bid
        $this->postJson("/api/v1/auctions/{$auction->id}/next-player")->assertOk();
        $this->postJson("/api/v1/auctions/{$auction->id}/bid", ['team_id' => $team->id])->assertOk();

        // Cannot move to next player while bid is open without force
        $this->postJson("/api/v1/auctions/{$auction->id}/next-player")->assertStatus(422);

        // Force moves to p2
        $this->postJson("/api/v1/auctions/{$auction->id}/next-player", ['player_id' => $p2->id, 'force' => true])
            ->assertOk()
            ->assertJsonPath('data.current_player_id', $p2->id);
    }

    public function test_bug8_place_bid_duplicate_idempotency_returns_full_body_with_auction(): void
    {
        $owner = User::factory()->create(['handle' => 'auc8', 'athlete_id' => 'PS-AUC008']);
        $auction = Auction::create([
            'organizer_id' => $owner->id,
            'title' => 'Idem Auction',
            'slug' => 'idem-auction',
            'sport' => 'cricket',
            'city' => 'Surat',
            'starts_at' => now(),
            'status' => 'live',
            'team_purse' => 1000000,
            'min_squad_size' => 1,
            'max_squad_size' => 15,
            'bid_timer_seconds' => 20,
        ]);
        $team = \App\Models\AuctionTeam::create([
            'auction_id' => $auction->id,
            'owner_user_id' => $owner->id,
            'name' => 'Surat Kings',
            'short_code' => 'SKG',
            'initial_purse' => 1000000,
            'remaining_purse' => 1000000,
        ]);
        \App\Models\AuctionPlayer::create([
            'auction_id' => $auction->id,
            'name' => 'Star Player',
            'role' => 'All-Rounder',
            'base_price' => 20000,
            'approved' => true,
            'status' => 'pending',
        ]);

        $this->actingAs($owner, 'sanctum');
        $this->postJson("/api/v1/auctions/{$auction->id}/next-player")->assertOk();

        $first = $this->postJson("/api/v1/auctions/{$auction->id}/bid", [
            'team_id' => $team->id,
            'idempotency_key' => 'same-key-123',
        ])->assertOk()->assertJsonPath('duplicate', false)->assertJsonStructure(['bid', 'auction', 'duplicate']);

        $second = $this->postJson("/api/v1/auctions/{$auction->id}/bid", [
            'team_id' => $team->id,
            'idempotency_key' => 'same-key-123',
        ])->assertOk()->assertJsonPath('duplicate', true)->assertJsonStructure(['bid', 'auction', 'duplicate']);

        $this->assertEquals($first->json('bid.id'), $second->json('bid.id'));
        $this->assertEquals($first->json('auction.current_bid'), $second->json('auction.current_bid'));
    }
}
