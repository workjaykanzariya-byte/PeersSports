<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\AuctionUpdated;
use App\Http\Controllers\Controller;
use App\Models\Auction;
use App\Models\AuctionEvent;
use App\Models\AuctionPlayer;
use App\Services\Auction\AuctionEngine;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AuctionController extends Controller
{
    public function __construct(private readonly AuctionEngine $engine) {}

    public function index(Request $request): JsonResponse
    {
        $query = Auction::with(['teams']);
        if ($status = $request->query('status')) {
            if ($status !== 'all') {
                $query->where('status', $status);
            }
        }
        if ($sport = $request->query('sport')) {
            $query->where('sport', $sport);
        }

        return response()->json(['data' => $query->latest('starts_at')->get()]);
    }

    public function show(string $slug): JsonResponse
    {
        $auction = Auction::where('slug', $slug)
            ->with(['teams.players', 'players', 'currentPlayer', 'events' => fn ($q) => $q->latest('id')->limit(30)])
            ->firstOrFail();

        return response()->json(['data' => $auction]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:160',
            'sport' => 'required|string|max:40',
            'city' => 'required|string|max:100',
            'venue' => 'nullable|string|max:200',
            'starts_at' => 'required|date',
            'team_purse' => 'required|integer|min:10000',
            'min_squad_size' => 'required|integer|min:1',
            'max_squad_size' => 'required|integer|gte:min_squad_size',
            'bid_timer_seconds' => 'required|integer|min:5|max:120',
            'registration_fee' => 'nullable|integer|min:0',
            'tournament_id' => 'nullable|integer|exists:tournaments,id',
        ]);

        $auction = Auction::create([
            ...$data,
            'organizer_id' => $request->user()->id,
            'slug' => Str::slug($data['title']) . '-' . Str::lower(Str::random(5)),
            'registration_fee' => $data['registration_fee'] ?? 0,
            'status' => 'upcoming',
        ]);

        return response()->json(['data' => $auction], 201);
    }

    public function registerPlayer(Request $request, string $slug): JsonResponse
    {
        $auction = Auction::where('slug', $slug)->firstOrFail();
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'role' => 'required|string|max:60',
            'city' => 'nullable|string|max:100',
            'age' => 'nullable|integer|min:10|max:80',
            'category_set' => 'nullable|string|max:40',
            'base_price' => 'nullable|integer|min:1000',
            'stats' => 'nullable|array',
        ]);

        $isFree = (int) $auction->registration_fee === 0;
        $player = AuctionPlayer::create([
            'auction_id' => $auction->id,
            'user_id' => $request->user()?->id,
            'name' => $data['name'],
            'role' => $data['role'],
            'city' => $data['city'] ?? null,
            'age' => $data['age'] ?? null,
            'category_set' => $data['category_set'] ?? 'Set A',
            'base_price' => $data['base_price'] ?? 10000,
            'stats' => $data['stats'] ?? null,
            'approved' => $isFree,
            'payment_status' => $isFree ? 'free' : 'unpaid',
            'status' => 'pending',
        ]);

        return response()->json([
            'data' => $player,
            'requires_payment' => ! $isFree,
        ], 201);
    }

    public function bid(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'team_id' => 'required|integer',
            'amount' => 'nullable|integer|min:1',
            'idempotency_key' => 'nullable|string|max:100',
        ]);

        $result = $this->engine->placeBid(
            $id,
            (int) $data['team_id'],
            isset($data['amount']) ? (int) $data['amount'] : null,
            $request->user()?->id,
            $data['idempotency_key'] ?? null
        );

        return response()->json($result);
    }

    public function nextPlayer(Request $request, int $id): JsonResponse
    {
        $playerId = $request->input('player_id');
        $auction = $this->engine->nextPlayer($id, $playerId ? (int) $playerId : null, $request->user()?->id);
        return response()->json(['data' => $auction]);
    }

    public function sold(Request $request, int $id): JsonResponse
    {
        $overrideTeamId = $request->input('team_id');
        $auction = $this->engine->markSold($id, $overrideTeamId ? (int) $overrideTeamId : null, $request->user()?->id);
        return response()->json(['data' => $auction]);
    }

    public function unsold(Request $request, int $id): JsonResponse
    {
        $auction = $this->engine->markUnsold($id, $request->user()?->id);
        return response()->json(['data' => $auction]);
    }

    public function undo(Request $request, int $id): JsonResponse
    {
        $auction = $this->engine->undoLastBid($id, $request->user()?->id);
        return response()->json(['data' => $auction]);
    }

    public function togglePause(Request $request, int $id): JsonResponse
    {
        $auction = Auction::findOrFail($id);
        $nextStatus = $auction->status === 'paused' ? 'live' : 'paused';
        $auction->update(['status' => $nextStatus]);

        AuctionEvent::create([
            'auction_id' => $auction->id,
            'actor_id' => $request->user()?->id,
            'event_type' => $nextStatus === 'paused' ? 'pause' : 'resume',
            'payload' => ['status' => $nextStatus],
        ]);

        broadcast(new AuctionUpdated($auction->id, $nextStatus, $auction->fresh(['teams', 'currentPlayer'])->toArray()));

        return response()->json(['data' => $auction->fresh()]);
    }

    public function importToTournament(int $id): JsonResponse
    {
        $count = $this->engine->importSquadsToTournament($id);
        return response()->json(['imported_teams' => $count]);
    }
}
