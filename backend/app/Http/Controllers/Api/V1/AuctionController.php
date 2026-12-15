<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\AuctionUpdated;
use App\Http\Controllers\Controller;
use App\Models\Auction;
use App\Models\AuctionEvent;
use App\Models\AuctionPlayer;
use App\Models\AuctionTeam;
use App\Models\Organisation;
use App\Models\Tournament;
use App\Services\Auction\AuctionEngine;
use App\Services\OrganisationPermission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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

        $query->latest('starts_at');
        if ($request->has('page')) {
            $perPage = min(100, max(1, (int) $request->query('per_page', 15)));
            $p = $query->paginate($perPage);
            return response()->json([
                'data' => $p->items(),
                'meta' => [
                    'current_page' => $p->currentPage(),
                    'per_page' => $p->perPage(),
                    'total' => $p->total(),
                    'last_page' => $p->lastPage(),
                ],
            ]);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        $auction = Auction::where('slug', $slug)
            ->with(['teams.players', 'players', 'currentPlayer', 'events' => fn ($q) => $q->latest('id')->limit(30)])
            ->firstOrFail();

        $user = $request->user('sanctum');
        $canControl = $user ? $this->canControlAuction($auction, $user) : false;
        $ownedTeamIds = $user
            ? AuctionTeam::where('auction_id', $auction->id)->where('owner_user_id', $user->id)->pluck('id')->values()
            : collect();

        return response()->json([
            'data' => [
                ...$auction->toArray(),
                'permissions' => [
                    'can_control' => $canControl,
                    'is_team_owner' => $ownedTeamIds->isNotEmpty(),
                    'owned_team_ids' => $ownedTeamIds,
                ],
            ],
        ]);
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

        $auction = Auction::findOrFail($id);
        $this->authorizeBidder($auction, $request->user(), (int) $data['team_id']);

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
        $this->authorizeControl(Auction::findOrFail($id), $request->user());
        $playerId = $request->input('player_id');
        $force = $request->boolean('force', false);
        $auction = $this->engine->nextPlayer($id, $playerId ? (int) $playerId : null, $request->user()?->id, $force);
        return response()->json(['data' => $auction]);
    }

    public function sold(Request $request, int $id): JsonResponse
    {
        $this->authorizeControl(Auction::findOrFail($id), $request->user());
        $overrideTeamId = $request->input('team_id');
        $auction = $this->engine->markSold($id, $overrideTeamId ? (int) $overrideTeamId : null, $request->user()?->id);
        return response()->json(['data' => $auction]);
    }

    public function unsold(Request $request, int $id): JsonResponse
    {
        $this->authorizeControl(Auction::findOrFail($id), $request->user());
        $auction = $this->engine->markUnsold($id, $request->user()?->id);
        return response()->json(['data' => $auction]);
    }

    public function undo(Request $request, int $id): JsonResponse
    {
        $this->authorizeControl(Auction::findOrFail($id), $request->user());
        $auction = $this->engine->undoLastBid($id, $request->user()?->id);
        return response()->json(['data' => $auction]);
    }

    public function togglePause(Request $request, int $id): JsonResponse
    {
        $auction = Auction::findOrFail($id);
        $this->authorizeControl($auction, $request->user());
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

    public function importToTournament(Request $request, int $id): JsonResponse
    {
        $this->authorizeControl(Auction::findOrFail($id), $request->user());
        $count = $this->engine->importSquadsToTournament($id);
        return response()->json(['imported_teams' => $count]);
    }

    private function canControlAuction(Auction $auction, $user): bool
    {
        if (! $user) {
            return false;
        }
        if ((int) $auction->organizer_id === (int) $user->id) {
            return true;
        }
        $isConductor = DB::table('auction_conductors')
            ->where('auction_id', $auction->id)
            ->where('user_id', $user->id)
            ->exists();
        if ($isConductor) {
            return true;
        }
        $orgId = $auction->organisation_id;
        if (! $orgId && $auction->tournament_id) {
            $orgId = Tournament::where('id', $auction->tournament_id)->value('organisation_id');
        }
        if ($orgId) {
            $org = Organisation::find($orgId);
            if ($org && OrganisationPermission::hasAtLeast($org, $user, 'admin')) {
                return true;
            }
        }
        return false;
    }

    private function authorizeControl(Auction $auction, $user): void
    {
        if (! $this->canControlAuction($auction, $user)) {
            abort(403, 'Only organisation Owner/Admin or an assigned conductor can control this auction.');
        }
    }

    private function authorizeBidder(Auction $auction, $user, int $teamId): void
    {
        if ($this->canControlAuction($auction, $user)) {
            return;
        }
        $ownsTeam = $user && AuctionTeam::where('auction_id', $auction->id)
            ->where('id', $teamId)
            ->where('owner_user_id', $user->id)
            ->exists();
        if (! $ownsTeam) {
            abort(403, 'Only assigned team owners or auction conductors can place bids for this team.');
        }
    }
}
