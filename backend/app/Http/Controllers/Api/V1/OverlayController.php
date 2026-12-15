<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Tournament;
use App\Services\OrganisationPermission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OverlayController extends Controller
{
    public function show(Request $request, string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with(['fixtures', 'organisation'])->firstOrFail();
        $settings = DB::table('overlay_settings')->where('tournament_id', $t->id)->first();

        $court = $request->query('court');
        $fixtures = $t->fixtures;
        if ($court) {
            $courtFixtures = $fixtures->filter(
                fn ($m) => strcasecmp((string) $m->court_name, (string) $court) === 0
                    && strcasecmp((string) $m->participant_b_name, 'BYE') !== 0
            )->values();
            $currentMatch = $courtFixtures->firstWhere('status', 'live')
                ?? $courtFixtures->firstWhere('status', 'scheduled')
                ?? $courtFixtures->first();
        } else {
            $currentMatch = $fixtures->firstWhere('status', 'live') ?? $fixtures->first();
        }

        return response()->json([
            'tournament' => $t,
            'court' => $court,
            'current_match' => $currentMatch,
            'settings' => $settings ?? [
                'source' => 'score_ticker',
                'cricket_style' => 'classic_bar',
                'primary_color' => '#1D4ED8',
                'secondary_color' => '#0F172A',
                'accent_color' => '#E11D48',
                'text_color' => '#FFFFFF',
                'score_color' => '#38BDF8',
                'position' => 'bottom',
                'stream_delay_seconds' => 0,
                'sponsors' => [],
                'cricket_splash' => false,
                'show_tournament_logo' => true,
                'show_team_logos' => true,
                'show_commentary' => false,
                'show_live_badge' => true,
                'show_powered_by' => true,
                'show_player_intro' => false,
            ],
        ]);
    }

    public function update(Request $request, string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with('organisation')->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'admin');

        $data = $request->validate([
            'source' => 'required|in:score_ticker,standings',
            'cricket_style' => 'required|in:classic_bar,broadcast_bar,maroon_tv,classic,broadcast,minimal',
            'primary_color' => 'required|string|max:20',
            'secondary_color' => 'required|string|max:20',
            'accent_color' => 'required|string|max:20',
            'text_color' => 'required|string|max:20',
            'score_color' => 'required|string|max:20',
            'position' => 'required|in:bottom,top,bottom-left,bottom-center,top-left,top-right',
            'stream_delay_seconds' => 'required|integer|min:0|max:300',
            'sponsors' => 'nullable|array',
            'cricket_splash' => 'boolean',
            'show_tournament_logo' => 'boolean',
            'show_team_logos' => 'boolean',
            'show_commentary' => 'boolean',
            'show_live_badge' => 'boolean',
            'show_powered_by' => 'boolean',
            'show_player_intro' => 'boolean',
        ]);

        DB::table('overlay_settings')->updateOrInsert(
            ['tournament_id' => $t->id],
            [
                ...$data,
                'sponsors' => json_encode($data['sponsors'] ?? []),
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );

        return response()->json(['message' => 'Overlay settings saved.']);
    }
}
