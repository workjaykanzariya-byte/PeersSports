<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\MatchScoreUpdated;
use App\Http\Controllers\Controller;
use App\Models\FixtureMatch;
use App\Models\Organisation;
use App\Models\Registration;
use App\Models\Tournament;
use App\Models\TournamentCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class TournamentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Tournament::with(['organisation', 'categories']);

        if ($status = $request->query('status')) {
            if ($status !== 'all') {
                $query->where('status', $status);
            }
        }
        if ($sport = $request->query('sport')) {
            $query->where('sport', $sport);
        }
        if ($city = $request->query('city')) {
            $query->where('city', 'like', "%{$city}%");
        }
        if ($format = $request->query('format')) {
            $query->where('format', $format);
        }
        if ($search = $request->query('q')) {
            $query->where(fn ($q) => $q->where('title', 'like', "%{$search}%")
                ->orWhere('city', 'like', "%{$search}%")
                ->orWhere('venue', 'like', "%{$search}%"));
        }

        $sort = $request->query('sort', 'date');
        $sort === 'popular'
            ? $query->withCount('registrations')->orderByDesc('registrations_count')
            : $query->orderBy('start_date');

        return response()->json($query->paginate(12));
    }

    public function show(string $slug): JsonResponse
    {
        $tournament = Tournament::where('slug', $slug)
            ->with(['organisation', 'categories', 'fixtures' => fn ($q) => $q->orderBy('match_number')])
            ->firstOrFail();

        return response()->json(['data' => $tournament]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'organisation_id' => 'nullable|integer|exists:organisations,id',
            'title' => 'required|string|max:160',
            'sport' => 'required|string|max:40',
            'format' => 'required|in:knockout,round_robin,group_knockout',
            'city' => 'required|string|max:100',
            'venue' => 'required|string|max:200',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'registration_deadline' => 'nullable|date',
            'description' => 'nullable|string',
            'rules' => 'nullable|string',
            'categories' => 'required|array|min:1',
            'categories.*.name' => 'required|string|max:120',
            'categories.*.entry_type' => 'required|in:individual,doubles,team',
            'categories.*.entry_fee' => 'required|integer|min:0',
            'categories.*.max_entries' => 'nullable|integer|min:2',
        ]);

        $user = $request->user();
        $orgId = $data['organisation_id'] ?? Organisation::where('owner_id', $user->id)->value('id');
        if (! $orgId) {
            $org = Organisation::create([
                'owner_id' => $user->id,
                'name' => "{$user->name} Sports Club",
                'slug' => Str::slug($user->name . '-club-' . Str::random(4)),
                'sport_focus' => $data['sport'],
                'city' => $data['city'],
            ]);
            $orgId = $org->id;
        }

        $tournament = Tournament::create([
            'organisation_id' => $orgId,
            'created_by' => $user->id,
            'title' => $data['title'],
            'slug' => Str::slug($data['title']) . '-' . Str::lower(Str::random(5)),
            'sport' => $data['sport'],
            'format' => $data['format'],
            'status' => 'upcoming',
            'city' => $data['city'],
            'venue' => $data['venue'],
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'registration_deadline' => $data['registration_deadline'] ?? null,
            'description' => $data['description'] ?? null,
            'rules' => $data['rules'] ?? null,
        ]);

        foreach ($data['categories'] as $cat) {
            $tournament->categories()->create($cat);
        }

        return response()->json(['data' => $tournament->load('categories', 'organisation')], 201);
    }

    public function register(Request $request, string $slug): JsonResponse
    {
        $tournament = Tournament::where('slug', $slug)->firstOrFail();

        $data = $request->validate([
            'category_id' => 'required|integer|exists:tournament_categories,id',
            'participant_name' => 'required|string|max:140',
            'partner_name' => 'nullable|string|max:140',
            'team_name' => 'nullable|string|max:140',
            'email' => 'required|email',
            'phone' => 'required|string|max:30',
            'roster' => 'nullable|array',
        ]);

        $category = TournamentCategory::where('tournament_id', $tournament->id)->findOrFail($data['category_id']);
        $isFree = (int) $category->entry_fee === 0;

        $registration = Registration::create([
            'tournament_id' => $tournament->id,
            'category_id' => $category->id,
            'user_id' => $request->user()?->id,
            'participant_name' => $data['participant_name'],
            'partner_name' => $data['partner_name'] ?? null,
            'team_name' => $data['team_name'] ?? null,
            'email' => $data['email'],
            'phone' => $data['phone'],
            'roster' => $data['roster'] ?? null,
            'amount_inr' => (int) $category->entry_fee,
            'payment_status' => $isFree ? 'free' : 'unpaid',
            'status' => $isFree ? 'confirmed' : 'pending_payment',
        ]);

        return response()->json([
            'data' => $registration,
            'requires_payment' => ! $isFree,
        ], 201);
    }

    public function generateDraws(Request $request, string $slug): JsonResponse
    {
        $tournament = Tournament::where('slug', $slug)->with('categories')->firstOrFail();
        $data = $request->validate([
            'category_id' => 'required|integer|exists:tournament_categories,id',
            'court_name' => 'nullable|string|max:60',
            'start_time' => 'nullable|date',
        ]);

        $entries = Registration::where('tournament_id', $tournament->id)
            ->where('category_id', $data['category_id'])
            ->where('status', 'confirmed')
            ->pluck('participant_name')
            ->values();

        if ($entries->count() < 2) {
            throw ValidationException::withMessages(['entries' => 'At least 2 confirmed entries are required.']);
        }

        $matches = [];
        $baseTime = $data['start_time'] ? now()->parse($data['start_time']) : now()->addDay()->setTime(9, 0);
        $court = $data['court_name'] ?? 'Court 1';

        for ($i = 0; $i < $entries->count(); $i += 2) {
            $a = $entries[$i];
            $b = $entries[$i + 1] ?? 'BYE';
            $slotTime = $baseTime->copy()->addMinutes(($i / 2) * 45);

            // Conflict check on same court + time
            $conflict = FixtureMatch::where('tournament_id', $tournament->id)
                ->where('court_name', $court)
                ->where('scheduled_at', $slotTime)
                ->exists();
            if ($conflict) {
                $slotTime->addMinutes(45);
            }

            $matches[] = FixtureMatch::create([
                'tournament_id' => $tournament->id,
                'category_id' => $data['category_id'],
                'round_name' => 'Round 1',
                'match_number' => ($i / 2) + 1,
                'court_name' => $court,
                'scheduled_at' => $slotTime,
                'participant_a_name' => $a,
                'participant_b_name' => $b,
                'status' => 'scheduled',
            ]);
        }

        return response()->json(['data' => $matches], 201);
    }

    public function updateScore(Request $request, int $matchId): JsonResponse
    {
        $match = FixtureMatch::findOrFail($matchId);
        $data = $request->validate([
            'score_a' => 'required|string|max:60',
            'score_b' => 'required|string|max:60',
            'status' => 'required|in:scheduled,live,completed',
            'winner_name' => 'nullable|string|max:140',
            'score_payload' => 'nullable|array',
        ]);

        $match->update($data);

        broadcast(new MatchScoreUpdated(
            $match->tournament_id,
            $match->id,
            $match->court_name,
            $match->fresh()->toArray()
        ));

        return response()->json(['data' => $match->fresh()]);
    }

    public function myDashboard(Request $request): JsonResponse
    {
        $user = $request->user();
        $tournaments = Tournament::where('created_by', $user->id)
            ->with(['categories', 'registrations.payments'])
            ->latest()
            ->get();

        $myRegistrations = Registration::where('user_id', $user->id)
            ->with(['tournament', 'category', 'payments'])
            ->latest()
            ->get();

        return response()->json([
            'tournaments' => $tournaments,
            'registrations' => $myRegistrations,
        ]);
    }
}
