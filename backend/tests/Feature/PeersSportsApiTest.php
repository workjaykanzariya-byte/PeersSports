<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\AuctionTeam;
use App\Models\Tournament;
use App\Models\User;
use App\Services\Payment\RazorpayService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Mockery;
use Tests\TestCase;

class PeersSportsApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_public_endpoints_return_seeded_data(): void
    {
        $this->getJson('/api/v1/tournaments')->assertOk()->assertJsonCount(12, 'data');
        $this->getJson('/api/v1/organisations')->assertOk()->assertJsonCount(4, 'data');
        $this->getJson('/api/v1/marketplace/crew')->assertOk()->assertJsonCount(10, 'data');
        $this->getJson('/api/v1/auctions')->assertOk()->assertJsonCount(3, 'data');
        $this->getJson('/api/v1/faqs')->assertOk()->assertJsonCount(8, 'data');
        $this->getJson('/api/v1/stats')->assertOk()->assertJsonStructure(['tournaments_created', 'matches_scored', 'play_sessions']);
    }

    public function test_tournament_registration_and_razorpay_order_verify_and_webhook(): void
    {
        config([
            'services.razorpay.key_id' => 'rzp_test_123',
            'services.razorpay.key_secret' => 'test_secret_abc',
            'services.razorpay.webhook_secret' => 'whsec_test_xyz',
        ]);

        $mock = Mockery::mock(RazorpayService::class)->makePartial();
        $mock->shouldReceive('createOrder')
            ->once()
            ->andReturn(['id' => 'order_test_999', 'amount' => 75000, 'currency' => 'INR']);
        $this->app->instance(RazorpayService::class, $mock);

        $tournament = Tournament::where('slug', 'skyline-bengaluru-open')->firstOrFail();
        $category = $tournament->categories()->firstOrFail();

        $regRes = $this->postJson("/api/v1/tournaments/{$tournament->slug}/register", [
            'category_id' => $category->id,
            'participant_name' => 'Ishaan Gupta',
            'email' => 'ishaan@example.com',
            'phone' => '9876543210',
        ])->assertCreated();

        $regId = $regRes->json('data.id');

        $orderRes = $this->postJson('/api/v1/payments/razorpay/order', [
            'payable_type' => 'registration',
            'payable_id' => $regId,
        ])->assertOk()->assertJsonFragment(['order_id' => 'order_test_999']);

        $validSig = hash_hmac('sha256', 'order_test_999|pay_test_111', 'test_secret_abc');

        // Reject tampered signature
        $this->postJson('/api/v1/payments/razorpay/verify', [
            'razorpay_order_id' => 'order_test_999',
            'razorpay_payment_id' => 'pay_test_111',
            'razorpay_signature' => 'invalid_sig',
        ])->assertStatus(422);

        // Accept valid signature
        $this->postJson('/api/v1/payments/razorpay/verify', [
            'razorpay_order_id' => 'order_test_999',
            'razorpay_payment_id' => 'pay_test_111',
            'razorpay_signature' => $validSig,
        ])->assertOk()->assertJsonFragment(['status' => 'paid']);

        $this->assertDatabaseHas('registrations', [
            'id' => $regId,
            'payment_status' => 'paid',
            'status' => 'confirmed',
        ]);

        // Webhook signature verification
        $payload = json_encode([
            'event' => 'payment.captured',
            'payload' => ['payment' => ['entity' => ['order_id' => 'order_test_999', 'id' => 'pay_test_111']]],
        ]);
        $whSig = hash_hmac('sha256', $payload, 'whsec_test_xyz');

        $this->call('POST', '/api/v1/webhooks/razorpay', [], [], [], [
            'HTTP_X-Razorpay-Signature' => $whSig,
            'CONTENT_TYPE' => 'application/json',
        ], $payload)->assertOk();
    }

    public function test_auction_bidding_idempotency_undo_and_sold_purse_deduction(): void
    {
        $user = User::where('email', 'organizer@peerssports.com')->firstOrFail();
        $auction = Auction::where('slug', 'mumbai-monsoon-cricket-auction-2026')->firstOrFail();
        $teamA = AuctionTeam::where('auction_id', $auction->id)->where('short_code', 'APX')->firstOrFail();
        $teamB = AuctionTeam::where('auction_id', $auction->id)->where('short_code', 'CRM')->firstOrFail();

        $this->actingAs($user, 'sanctum');

        // First bid at base price (50,000) with idempotency key
        $this->postJson("/api/v1/auctions/{$auction->id}/bid", [
            'team_id' => $teamA->id,
            'idempotency_key' => 'idem-1',
        ])->assertOk()->assertJsonPath('duplicate', false);

        // Duplicate idempotency key is safely ignored
        $this->postJson("/api/v1/auctions/{$auction->id}/bid", [
            'team_id' => $teamA->id,
            'idempotency_key' => 'idem-1',
        ])->assertOk()->assertJsonPath('duplicate', true);

        // Team B outbids
        $this->postJson("/api/v1/auctions/{$auction->id}/bid", [
            'team_id' => $teamB->id,
        ])->assertOk();

        // Undo last bid reverts to Team A
        $this->postJson("/api/v1/auctions/{$auction->id}/undo")
            ->assertOk()
            ->assertJsonPath('data.leading_team_id', $teamA->id);

        // Mark sold deducts Team A purse
        $this->postJson("/api/v1/auctions/{$auction->id}/sold")->assertOk();

        $this->assertDatabaseHas('auction_teams', [
            'id' => $teamA->id,
            'remaining_purse' => 950000,
            'players_count' => 1,
        ]);
    }
}
