<?php

namespace App\Services\Auction;

use App\Events\AuctionUpdated;
use App\Models\Auction;
use App\Models\AuctionBid;
use App\Models\AuctionEvent;
use App\Models\AuctionPlayer;
use App\Models\AuctionTeam;
use App\Models\Registration;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AuctionEngine
{
    public function placeBid(
        int $auctionId,
        int $teamId,
        ?int $amount = null,
        ?int $actorUserId = null,
        ?string $idempotencyKey = null
    ): array {
        return DB::transaction(function () use ($auctionId, $teamId, $amount, $actorUserId, $idempotencyKey) {
            if ($idempotencyKey) {
                $existing = AuctionBid::where('idempotency_key', $idempotencyKey)->first();
                if ($existing) {
                    $fresh = Auction::with(['teams', 'currentPlayer'])->findOrFail($auctionId);
                    return ['bid' => $existing, 'auction' => $fresh, 'duplicate' => true];
                }
            }

            /** @var Auction $auction */
            $auction = Auction::lockForUpdate()->findOrFail($auctionId);

            if ($auction->status !== 'live') {
                throw ValidationException::withMessages(['auction' => 'Auction is not live.']);
            }
            if (! $auction->current_player_id) {
                throw ValidationException::withMessages(['player' => 'No active player on the block.']);
            }
            if ($auction->timer_ends_at && now()->greaterThan($auction->timer_ends_at)) {
                throw ValidationException::withMessages(['timer' => 'Bid timer has expired.']);
            }

            /** @var AuctionTeam $team */
            $team = AuctionTeam::lockForUpdate()
                ->where('auction_id', $auction->id)
                ->findOrFail($teamId);

            if ($team->players_count >= $auction->max_squad_size) {
                throw ValidationException::withMessages(['squad' => "{$team->name} has reached max squad size."]);
            }

            /** @var AuctionPlayer $player */
            $player = AuctionPlayer::lockForUpdate()->findOrFail($auction->current_player_id);

            $minNextBid = $auction->current_bid
                ? $auction->current_bid + $this->incrementFor($auction, (int) $auction->current_bid)
                : (int) $player->base_price;

            $bidAmount = $amount ?? $minNextBid;

            if ($auction->leading_team_id === $team->id) {
                throw ValidationException::withMessages(['team' => "{$team->name} is already the highest bidder."]);
            }
            if ($bidAmount < $minNextBid) {
                throw ValidationException::withMessages(['amount' => "Bid must be at least {$minNextBid}."]);
            }

            // Reserve minimum base price for remaining mandatory squad slots
            $slotsNeededAfterThis = max(0, ($auction->min_squad_size - 1) - $team->players_count);
            $reserveNeeded = $slotsNeededAfterThis * 10000;
            $maxBidAllowed = max(0, $team->remaining_purse - $reserveNeeded);

            if ($bidAmount > $maxBidAllowed) {
                throw ValidationException::withMessages([
                    'purse' => "Insufficient purse. Max bid allowed for {$team->name} is {$maxBidAllowed}.",
                ]);
            }

            $bid = AuctionBid::create([
                'auction_id' => $auction->id,
                'auction_player_id' => $player->id,
                'auction_team_id' => $team->id,
                'user_id' => $actorUserId,
                'amount' => $bidAmount,
                'idempotency_key' => $idempotencyKey,
            ]);

            $auction->update([
                'current_bid' => $bidAmount,
                'leading_team_id' => $team->id,
                'timer_ends_at' => now()->addSeconds($auction->bid_timer_seconds),
            ]);

            AuctionEvent::create([
                'auction_id' => $auction->id,
                'actor_id' => $actorUserId,
                'event_type' => 'bid',
                'payload' => [
                    'player_id' => $player->id,
                    'team_id' => $team->id,
                    'team_name' => $team->name,
                    'amount' => $bidAmount,
                ],
            ]);

            $fresh = $auction->fresh(['teams', 'currentPlayer']);
            DB::afterCommit(fn () => broadcast(new AuctionUpdated($auction->id, 'bid', $fresh->toArray())));

            return ['bid' => $bid, 'auction' => $fresh, 'duplicate' => false];
        });
    }

    public function markSold(int $auctionId, ?int $overrideTeamId = null, ?int $actorUserId = null): Auction
    {
        return DB::transaction(function () use ($auctionId, $overrideTeamId, $actorUserId) {
            $auction = Auction::lockForUpdate()->findOrFail($auctionId);
            if (! $auction->current_player_id) {
                throw ValidationException::withMessages(['player' => 'No active player on the block.']);
            }

            $player = AuctionPlayer::lockForUpdate()
                ->where('auction_id', $auction->id)
                ->findOrFail($auction->current_player_id);

            if ($player->status !== 'live') {
                throw ValidationException::withMessages(['player' => 'Only a live player can be marked sold.']);
            }

            $winningTeamId = $overrideTeamId ?? $auction->leading_team_id;

            if (! $winningTeamId) {
                throw ValidationException::withMessages(['team' => 'No leading team to sell player to.']);
            }

            $team = AuctionTeam::lockForUpdate()
                ->where('auction_id', $auction->id)
                ->findOrFail($winningTeamId);

            if ($team->players_count >= $auction->max_squad_size) {
                throw ValidationException::withMessages(['squad' => "{$team->name} has reached max squad size."]);
            }

            $soldPrice = (int) ($auction->current_bid ?? $player->base_price);

            if ($soldPrice > $team->remaining_purse) {
                throw ValidationException::withMessages(['purse' => 'Team does not have enough purse.']);
            }

            $team->update([
                'remaining_purse' => $team->remaining_purse - $soldPrice,
                'players_count' => $team->players_count + 1,
            ]);

            $player->update([
                'status' => 'sold',
                'sold_price' => $soldPrice,
                'sold_team_id' => $team->id,
            ]);

            AuctionEvent::create([
                'auction_id' => $auction->id,
                'actor_id' => $actorUserId,
                'event_type' => 'sold',
                'payload' => [
                    'player_id' => $player->id,
                    'player_name' => $player->name,
                    'team_id' => $team->id,
                    'team_name' => $team->name,
                    'sold_price' => $soldPrice,
                ],
            ]);

            $auction->update([
                'current_player_id' => null,
                'current_bid' => null,
                'leading_team_id' => null,
                'timer_ends_at' => null,
            ]);

            $fresh = $auction->fresh(['teams', 'currentPlayer']);
            DB::afterCommit(fn () => broadcast(new AuctionUpdated($auction->id, 'sold', [
                'sold_player' => $player->fresh(),
                'sold_team' => $team->fresh(),
                'auction' => $fresh,
            ])));

            return $fresh;
        });
    }

    public function markUnsold(int $auctionId, ?int $actorUserId = null): Auction
    {
        return DB::transaction(function () use ($auctionId, $actorUserId) {
            $auction = Auction::lockForUpdate()->findOrFail($auctionId);
            $player = AuctionPlayer::lockForUpdate()->findOrFail($auction->current_player_id);

            $player->update(['status' => 'unsold']);

            AuctionEvent::create([
                'auction_id' => $auction->id,
                'actor_id' => $actorUserId,
                'event_type' => 'unsold',
                'payload' => ['player_id' => $player->id, 'player_name' => $player->name],
            ]);

            $auction->update([
                'current_player_id' => null,
                'current_bid' => null,
                'leading_team_id' => null,
                'timer_ends_at' => null,
            ]);

            $fresh = $auction->fresh(['teams', 'currentPlayer']);
            DB::afterCommit(fn () => broadcast(new AuctionUpdated($auction->id, 'unsold', $fresh->toArray())));

            return $fresh;
        });
    }

    public function nextPlayer(int $auctionId, ?int $playerId = null, ?int $actorUserId = null, bool $force = false): Auction
    {
        return DB::transaction(function () use ($auctionId, $playerId, $actorUserId, $force) {
            $auction = Auction::lockForUpdate()->findOrFail($auctionId);

            if (! $force && $auction->current_player_id && ($auction->current_bid !== null || $auction->leading_team_id !== null)) {
                throw ValidationException::withMessages([
                    'player' => 'Cannot move to next player while a bid is open.',
                ]);
            }

            if ($force && $auction->current_player_id) {
                AuctionPlayer::where('id', $auction->current_player_id)
                    ->where('status', 'live')
                    ->update(['status' => 'pending']);
            }

            $query = AuctionPlayer::where('auction_id', $auction->id)->where('approved', true);
            $player = $playerId
                ? $query->where('status', $force ? '!=' : '=', $force ? 'sold' : 'pending')->findOrFail($playerId)
                : $query->where('status', 'pending')->orderBy('id')->first();

            if (! $player) {
                throw ValidationException::withMessages(['player' => 'No pending players remaining.']);
            }

            $player->update(['status' => 'live']);
            $auction->update([
                'status' => 'live',
                'current_player_id' => $player->id,
                'current_bid' => null,
                'leading_team_id' => null,
                'timer_ends_at' => now()->addSeconds($auction->bid_timer_seconds),
            ]);

            AuctionEvent::create([
                'auction_id' => $auction->id,
                'actor_id' => $actorUserId,
                'event_type' => 'next_player',
                'payload' => ['player_id' => $player->id, 'player_name' => $player->name],
            ]);

            $fresh = $auction->fresh(['teams', 'currentPlayer']);
            DB::afterCommit(fn () => broadcast(new AuctionUpdated($auction->id, 'next_player', $fresh->toArray())));

            return $fresh;
        });
    }

    public function undoLastBid(int $auctionId, ?int $actorUserId = null): Auction
    {
        return DB::transaction(function () use ($auctionId, $actorUserId) {
            $auction = Auction::lockForUpdate()->findOrFail($auctionId);
            if (! $auction->current_player_id) {
                throw ValidationException::withMessages(['bid' => 'No active player.']);
            }

            $lastBid = AuctionBid::where('auction_id', $auction->id)
                ->where('auction_player_id', $auction->current_player_id)
                ->latest('id')
                ->first();

            if (! $lastBid) {
                throw ValidationException::withMessages(['bid' => 'No bid to undo.']);
            }

            $lastBid->delete();

            $prevBid = AuctionBid::where('auction_id', $auction->id)
                ->where('auction_player_id', $auction->current_player_id)
                ->latest('id')
                ->first();

            $auction->update([
                'current_bid' => $prevBid?->amount,
                'leading_team_id' => $prevBid?->auction_team_id,
                'timer_ends_at' => now()->addSeconds($auction->bid_timer_seconds),
            ]);

            AuctionEvent::create([
                'auction_id' => $auction->id,
                'actor_id' => $actorUserId,
                'event_type' => 'undo',
                'payload' => ['reverted_amount' => $lastBid->amount],
            ]);

            $fresh = $auction->fresh(['teams', 'currentPlayer']);
            DB::afterCommit(fn () => broadcast(new AuctionUpdated($auction->id, 'undo', $fresh->toArray())));

            return $fresh;
        });
    }

    public function importSquadsToTournament(int $auctionId): int
    {
        $auction = Auction::with(['teams.players', 'tournament.categories'])->findOrFail($auctionId);
        if (! $auction->tournament || $auction->tournament->categories->isEmpty()) {
            throw ValidationException::withMessages(['tournament' => 'No linked tournament/category found.']);
        }

        $category = $auction->tournament->categories->first();
        $imported = 0;

        foreach ($auction->teams as $team) {
            Registration::updateOrCreate(
                [
                    'tournament_id' => $auction->tournament->id,
                    'category_id' => $category->id,
                    'team_name' => $team->name,
                ],
                [
                    'participant_name' => $team->name,
                    'email' => 'team-' . $team->id . '@peerssports.com',
                    'phone' => '+00 00000 00000',
                    'roster' => $team->players->pluck('name')->values()->all(),
                    'status' => 'confirmed',
                    'payment_status' => 'free',
                    'amount_inr' => 0,
                ]
            );
            $imported++;
        }

        return $imported;
    }

    private function incrementFor(Auction $auction, int $currentBid): int
    {
        $slabs = $auction->increment_slabs ?? [
            ['up_to' => 50000, 'step' => 2000],
            ['up_to' => 200000, 'step' => 5000],
            ['up_to' => 999999999, 'step' => 10000],
        ];

        foreach ($slabs as $slab) {
            if ($currentBid < (int) ($slab['up_to'] ?? 0)) {
                return (int) ($slab['step'] ?? 2000);
            }
        }

        return 5000;
    }
}
