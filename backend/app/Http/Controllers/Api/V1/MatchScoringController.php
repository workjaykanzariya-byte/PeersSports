<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\FixtureMatch;
use App\Models\MatchEvent;
use App\Services\OrganisationPermission;
use App\Services\Scoring\MatchScoringService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MatchScoringController extends Controller
{
    public function __construct(private readonly MatchScoringService $scoring) {}

    public function index(Request $request, int $id): JsonResponse
    {
        $match = FixtureMatch::findOrFail($id);
        $afterSeq = (int) $request->query('after_seq', 0);

        $events = MatchEvent::where('match_id', $match->id)
            ->where('seq', '>', $afterSeq)
            ->orderBy('seq')
            ->get();

        return response()->json([
            'match' => $match,
            'events' => $events,
        ]);
    }

    public function storeBatch(Request $request, int $id): JsonResponse
    {
        $match = FixtureMatch::with('tournament.organisation')->findOrFail($id);
        OrganisationPermission::authorize($match->tournament->organisation, $request->user(), 'scorer');

        $data = $request->validate([
            'events' => 'required|array|min:1|max:100',
            'events.*.client_event_id' => 'required|string|max:120',
            'events.*.type' => 'required|string|max:40',
            'events.*.payload' => 'nullable|array',
        ]);

        $userId = $request->user()->id;
        $inserted = [];

        DB::transaction(function () use ($match, $data, $userId, &$inserted) {
            $seq = (int) MatchEvent::where('match_id', $match->id)->max('seq');

            foreach ($data['events'] as $ev) {
                $existing = MatchEvent::where('client_event_id', $ev['client_event_id'])->first();
                if ($existing) {
                    $inserted[] = $existing;
                    continue;
                }
                $seq++;
                $inserted[] = MatchEvent::create([
                    'match_id' => $match->id,
                    'seq' => $seq,
                    'type' => $ev['type'],
                    'payload' => $ev['payload'] ?? [],
                    'client_event_id' => $ev['client_event_id'],
                    'created_by' => $userId,
                ]);
            }
        });

        $updatedMatch = $this->scoring->recompute($match);

        return response()->json([
            'match' => $updatedMatch,
            'events' => $inserted,
        ], 201);
    }

    public function undo(Request $request, int $id): JsonResponse
    {
        $match = FixtureMatch::with('tournament.organisation')->findOrFail($id);
        OrganisationPermission::authorize($match->tournament->organisation, $request->user(), 'scorer');

        $last = MatchEvent::where('match_id', $match->id)->orderByDesc('seq')->first();
        if (! $last) {
            return response()->json(['message' => 'No match events to undo.'], 422);
        }

        $last->delete();
        $updatedMatch = $this->scoring->recompute($match);

        return response()->json([
            'match' => $updatedMatch,
            'undone_event_id' => $last->id,
        ]);
    }
}
