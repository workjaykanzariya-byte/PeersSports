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
    public function show(string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with(['fixtures', 'organisation'])->firstOrFail();
        $settings = DB::table('overlay_settings')->where('tournament_id', $t->id)->first();

        return response()->json([
            'tournament' => $t,
            'settings' => $settings ?? [
                'cricket_style' => 'classic',
                'primary_color' => '#1D4ED8',
                'accent_color' => '#E11D48',
                'position' => 'bottom-left',
                'stream_delay_seconds' => 0,
                'sponsors' => [],
            ],
        ]);
    }

    public function update(Request $request, string $slug): JsonResponse
    {
        $t = Tournament::where('slug', $slug)->with('organisation')->firstOrFail();
        OrganisationPermission::authorize($t->organisation, $request->user(), 'admin');

        $data = $request->validate([
            'cricket_style' => 'required|in:classic,broadcast,minimal',
            'primary_color' => 'required|string|max:20',
            'accent_color' => 'required|string|max:20',
            'position' => 'required|in:bottom-left,bottom-center,top-left,top-right',
            'stream_delay_seconds' => 'required|integer|min:0|max:300',
            'sponsors' => 'nullable|array',
        ]);

        DB::table('overlay_settings')->updateOrInsert(
            ['tournament_id' => $t->id],
            [
                'cricket_style' => $data['cricket_style'],
                'primary_color' => $data['primary_color'],
                'accent_color' => $data['accent_color'],
                'position' => $data['position'],
                'stream_delay_seconds' => $data['stream_delay_seconds'],
                'sponsors' => json_encode($data['sponsors'] ?? []),
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );

        return response()->json(['message' => 'Overlay settings saved.']);
    }
}
