<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\CrewBooking;
use App\Models\CrewProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MarketplaceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = CrewProfile::where('approved', true);

        if ($role = $request->query('role')) {
            $query->where('role', $role);
        }
        if ($city = $request->query('city')) {
            $query->where('city', 'like', "%{$city}%");
        }

        $profiles = $query->orderByDesc('experience_years')->get()->map(function (CrewProfile $p) {
            return $p->makeHidden('contact_phone');
        });

        return response()->json(['data' => $profiles]);
    }

    public function join(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'role' => 'required|in:scorer,umpire,commentator,streamer',
            'sports' => 'required|array|min:1',
            'city' => 'required|string|max:100',
            'experience_years' => 'required|integer|min:0|max:50',
            'day_rate_inr' => 'required|integer|min:0',
            'availability' => 'required|string|max:100',
            'contact_phone' => 'required|string|max:30',
            'bio' => 'nullable|string|max:1000',
        ]);

        $profile = CrewProfile::create([
            ...$data,
            'user_id' => $request->user()?->id,
            'approved' => false,
        ]);

        return response()->json(['data' => $profile->makeHidden('contact_phone'), 'message' => 'Application submitted for review.'], 201);
    }

    public function book(Request $request, int $id): JsonResponse
    {
        $profile = CrewProfile::where('approved', true)->findOrFail($id);
        $data = $request->validate([
            'tournament_id' => 'nullable|integer|exists:tournaments,id',
            'event_date' => 'required|date',
            'message' => 'nullable|string|max:1000',
        ]);

        $booking = CrewBooking::create([
            'crew_profile_id' => $profile->id,
            'organizer_id' => $request->user()->id,
            'tournament_id' => $data['tournament_id'] ?? null,
            'event_date' => $data['event_date'],
            'message' => $data['message'] ?? null,
            'status' => 'pending',
        ]);

        return response()->json(['data' => $booking, 'message' => 'Booking request sent. Phone remains private until accepted.'], 201);
    }
}
