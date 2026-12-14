<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Organisation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrganisationController extends Controller
{
    public function index(): JsonResponse
    {
        $orgs = Organisation::withCount('tournaments')->orderByDesc('members_count')->get();
        return response()->json(['data' => $orgs]);
    }

    public function show(string $slug): JsonResponse
    {
        $org = Organisation::where('slug', $slug)
            ->with(['tournaments' => fn ($q) => $q->with('categories')->latest('start_date')])
            ->firstOrFail();

        return response()->json(['data' => $org]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:140',
            'sport_focus' => 'required|string|max:80',
            'city' => 'required|string|max:100',
            'description' => 'nullable|string',
        ]);

        $org = Organisation::create([
            ...$data,
            'owner_id' => $request->user()->id,
            'slug' => Str::slug($data['name']) . '-' . Str::lower(Str::random(4)),
            'members_count' => 1,
        ]);

        return response()->json(['data' => $org], 201);
    }

    public function follow(Request $request, string $slug): JsonResponse
    {
        $org = Organisation::where('slug', $slug)->firstOrFail();
        $userId = $request->user()->id;

        $exists = DB::table('organisation_members')
            ->where('organisation_id', $org->id)
            ->where('user_id', $userId)
            ->exists();

        if (! $exists) {
            DB::table('organisation_members')->insert([
                'organisation_id' => $org->id,
                'user_id' => $userId,
                'role' => 'member',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $org->increment('members_count');
        }

        return response()->json(['members_count' => $org->fresh()->members_count, 'following' => true]);
    }
}
