<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\FixtureMatch;
use App\Models\Registration;
use App\Models\Tournament;
use App\Models\TournamentCategory;
use App\Services\OrganisationPermission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrganiserDeskController extends Controller
{
    public function overview(Request $request, string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with(['organisation', 'categories', 'fixtures'])->firstOrFail();
        $role = OrganisationPermission::authorize($t->organisation, $request->user(), 'scorer');

        $regs = Registration::where('tournament_id', $t->id)->with('category')->latest()->get();
        $teams = DB::table('teams')->where('tournament_id', $t->id)->get();
        $groups = DB::table('tournament_groups')->where('tournament_id', $t->id)->get();
        $passTypes = DB::table('registration_pass_types')->where('tournament_id', $t->id)->get();
        $courts = DB::table('courts')->where('tournament_id', $t->id)->orderBy('sort_order')->get();
        $schedule = DB::table('schedule_settings')->where('tournament_id', $t->id)->first();

        return response()->json([
            'tournament' => $t,
            'my_role' => $role,
            'registrations' => $regs,
            'teams' => $teams,
            'groups' => $groups,
            'pass_types' => $passTypes,
            'courts' => $courts,
            'schedule' => $schedule,
        ]);
    }

    public function reviewRegistration(Request $request, string $slug, int $regId): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with('organisation')->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'moderator');

        $data = $request->validate(['action' => 'required|in:approve,reject']);
        $reg = Registration::where('tournament_id', $t->id)->findOrFail($regId);

        if ($data['action'] === 'approve') {
            $reg->update(['status' => 'confirmed', 'payment_status' => $reg->amount_inr > 0 ? 'paid' : 'free']);
        } else {
            $reg->update(['status' => 'cancelled']);
        }

        return response()->json(['data' => $reg->fresh()]);
    }

    public function savePassType(Request $request, string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with('organisation')->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'admin');

        $data = $request->validate([
            'name' => 'required|string|max:80',
            'type' => 'required|in:team,visitor,vip',
            'capacity' => 'nullable|integer|min:1',
            'fee' => 'required|integer|min:0',
            'auto_approve' => 'boolean',
            'email_confirmation' => 'boolean',
        ]);

        $id = DB::table('registration_pass_types')->insertGetId([
            'tournament_id' => $t->id,
            'name' => $data['name'],
            'type' => $data['type'],
            'capacity' => $data['capacity'] ?? null,
            'fee' => $data['fee'],
            'auto_approve' => $data['auto_approve'] ?? false,
            'email_confirmation' => $data['email_confirmation'] ?? true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['id' => $id], 201);
    }

    public function saveCategory(Request $request, string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with('organisation')->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'admin');

        $data = $request->validate([
            'id' => 'nullable|integer',
            'name' => 'required|string|max:120',
            'entry_type' => 'required|in:individual,doubles,team',
            'entry_fee' => 'required|integer|min:0',
        ]);

        if (! empty($data['id'])) {
            $cat = TournamentCategory::where('tournament_id', $t->id)->findOrFail($data['id']);
            $cat->update($data);
            return response()->json(['data' => $cat]);
        }

        $cat = $t->categories()->create($data);
        return response()->json(['data' => $cat], 201);
    }

    public function deleteCategory(Request $request, string $slug, int $catId): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with('organisation')->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'admin');
        TournamentCategory::where('tournament_id', $t->id)->where('id', $catId)->delete();
        return response()->json(['message' => 'Category removed.']);
    }

    public function saveGroup(Request $request, string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with('organisation')->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'admin');

        $data = $request->validate([
            'name' => 'required|string|max:80',
            'qualifiers_count' => 'required|integer|min:1|max:16',
        ]);

        $id = DB::table('tournament_groups')->insertGetId([
            'tournament_id' => $t->id,
            'name' => $data['name'],
            'qualifiers_count' => $data['qualifiers_count'],
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['id' => $id], 201);
    }

    public function addTeam(Request $request, string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with('organisation')->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'admin');

        $data = $request->validate([
            'name' => 'required|string|max:140',
            'short_code' => 'nullable|string|max:16',
            'group_id' => 'nullable|integer',
            'city_or_club' => 'nullable|string|max:140',
            'members' => 'nullable|array',
        ]);

        $teamId = DB::table('teams')->insertGetId([
            'tournament_id' => $t->id,
            'group_id' => $data['group_id'] ?? null,
            'name' => $data['name'],
            'short_code' => $data['short_code'] ?? strtoupper(substr($data['name'], 0, 3)),
            'city_or_club' => $data['city_or_club'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        foreach ($data['members'] ?? [] as $mName) {
            if (trim((string) $mName) !== '') {
                DB::table('team_members')->insert([
                    'team_id' => $teamId,
                    'name' => trim((string) $mName),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        return response()->json(['id' => $teamId], 201);
    }

    public function checkIn(Request $request, string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with('organisation')->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'moderator');

        $data = $request->validate(['pass_code' => 'required|string|max:32']);
        $reg = Registration::where('tournament_id', $t->id)
            ->where('pass_code', strtoupper(trim($data['pass_code'])))
            ->first();

        if (! $reg) {
            throw ValidationException::withMessages(['pass_code' => 'No registration found with that pass code.']);
        }

        $reg->update(['checked_in_at' => now()]);
        return response()->json(['data' => $reg->fresh()]);
    }

    public function generateDraws(Request $request, string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with(['organisation', 'categories'])->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'admin');

        $data = $request->validate([
            'category_id' => 'required|integer',
            'draw_format' => 'required|in:knockout,round_robin,group_knockout',
        ]);

        $teamNames = DB::table('teams')->where('tournament_id', $t->id)->pluck('name')->values();
        if ($teamNames->count() < 2) {
            $teamNames = Registration::where('tournament_id', $t->id)
                ->where('category_id', $data['category_id'])
                ->where('status', 'confirmed')
                ->pluck('participant_name')
                ->values();
        }

        if ($teamNames->count() < 2) {
            throw ValidationException::withMessages(['teams' => 'At least 2 confirmed teams/entries are required to generate a draw.']);
        }

        $matches = [];
        $matchNo = 1;
        if ($data['draw_format'] === 'round_robin' || $data['draw_format'] === 'group_knockout') {
            for ($i = 0; $i < $teamNames->count(); $i++) {
                for ($j = $i + 1; $j < $teamNames->count(); $j++) {
                    $matches[] = FixtureMatch::create([
                        'tournament_id' => $t->id,
                        'category_id' => $data['category_id'],
                        'round_name' => $data['draw_format'] === 'group_knockout' ? 'Group Stage' : 'Round Robin',
                        'match_number' => $matchNo++,
                        'court_name' => 'Court ' . (($matchNo % 2) + 1),
                        'participant_a_name' => $teamNames[$i],
                        'participant_b_name' => $teamNames[$j],
                        'status' => 'scheduled',
                    ]);
                }
            }
        } else {
            for ($i = 0; $i < $teamNames->count(); $i += 2) {
                $matches[] = FixtureMatch::create([
                    'tournament_id' => $t->id,
                    'category_id' => $data['category_id'],
                    'round_name' => 'Round 1',
                    'match_number' => $matchNo++,
                    'court_name' => 'Court 1',
                    'participant_a_name' => $teamNames[$i],
                    'participant_b_name' => $teamNames[$i + 1] ?? 'BYE',
                    'status' => 'scheduled',
                ]);
            }
        }

        return response()->json(['data' => $matches], 201);
    }

    public function updateMatch(Request $request, string $slug, int $matchId): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with('organisation')->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'moderator');

        $match = FixtureMatch::where('tournament_id', $t->id)->findOrFail($matchId);
        $data = $request->validate([
            'court_name' => 'nullable|string|max:60',
            'scheduled_at' => 'nullable|date',
            'participant_a_name' => 'required|string|max:140',
            'participant_b_name' => 'required|string|max:140',
        ]);

        $match->update($data);
        return response()->json(['data' => $match->fresh()]);
    }

    public function saveSchedule(Request $request, string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with('organisation')->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'admin');

        $data = $request->validate([
            'venue' => 'nullable|string|max:255',
            'match_length_minutes' => 'required|integer|min:10|max:360',
            'parallel_matches' => 'required|integer|min:1|max:20',
            'courts' => 'nullable|array',
            'apply' => 'boolean',
        ]);

        DB::table('schedule_settings')->updateOrInsert(
            ['tournament_id' => $t->id],
            [
                'venue' => $data['venue'] ?? $t->venue,
                'match_length_minutes' => $data['match_length_minutes'],
                'parallel_matches' => $data['parallel_matches'],
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );

        $courtList = ! empty($data['courts']) ? $data['courts'] : ['Court 1', 'Court 2'];
        $matches = FixtureMatch::where('tournament_id', $t->id)->orderBy('match_number')->get();
        $start = now()->parse($t->start_date)->setTime(9, 0);

        $preview = [];
        $clashes = [];
        $slotIdx = 0;

        foreach ($matches as $idx => $m) {
            $court = $courtList[$idx % count($courtList)];
            $slotTime = $start->copy()->addMinutes(intdiv($idx, $data['parallel_matches']) * $data['match_length_minutes']);

            // Player clash check in same slot
            foreach ($preview as $prev) {
                if ($prev['scheduled_at'] === $slotTime->toIso8601String() && (
                    $prev['participant_a_name'] === $m->participant_a_name ||
                    $prev['participant_b_name'] === $m->participant_b_name ||
                    $prev['court_name'] === $court
                )) {
                    $clashes[] = "Slot clash resolved for Match #{$m->match_number}";
                    $slotTime->addMinutes($data['match_length_minutes']);
                }
            }

            $item = [
                'id' => $m->id,
                'match_number' => $m->match_number,
                'court_name' => $court,
                'scheduled_at' => $slotTime->toIso8601String(),
                'participant_a_name' => $m->participant_a_name,
                'participant_b_name' => $m->participant_b_name,
            ];
            $preview[] = $item;

            if (! empty($data['apply'])) {
                $m->update(['court_name' => $court, 'scheduled_at' => $slotTime]);
            }
            $slotIdx++;
        }

        return response()->json(['preview' => $preview, 'clashes' => $clashes, 'applied' => (bool) ($data['apply'] ?? false)]);
    }

    public function saveCourt(Request $request, string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with('organisation')->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'moderator');

        $data = $request->validate([
            'name' => 'required|string|max:80',
            'area_label' => 'nullable|string|max:80',
        ]);

        $id = DB::table('courts')->insertGetId([
            'tournament_id' => $t->id,
            'name' => $data['name'],
            'area_label' => $data['area_label'] ?? $data['name'],
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['id' => $id], 201);
    }
}
