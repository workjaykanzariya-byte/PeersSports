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
}
