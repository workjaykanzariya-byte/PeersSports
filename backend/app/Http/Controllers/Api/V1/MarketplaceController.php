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
            'country' => 'nullable|string|max:80',
            'state' => 'nullable|string|max:100',
            'city' => 'required|string|max:100',
            'experience_years' => 'required|integer|min:0|max:50',
            'currency' => 'nullable|string|max:10',
            'fee_per_match' => 'nullable|integer|min:0',
            'day_rate_inr' => 'nullable|integer|min:0',
            'fee_per_tournament' => 'nullable|integer|min:0',
            'negotiable' => 'boolean',
            'languages' => 'nullable|array',
            'availability' => 'required|in:weekends,weekdays,flexible',
            'contact_phone' => 'nullable|string|max:30',
            'bio' => 'nullable|string|max:1000',
            'consent_public' => 'accepted',
        ]);

        $profile = CrewProfile::create([
            ...$data,
            'day_rate_inr' => $data['day_rate_inr'] ?? 0,
            'contact_phone' => $data['contact_phone'] ?? '',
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
