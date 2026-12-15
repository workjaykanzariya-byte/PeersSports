<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\CrewBooking;
use App\Models\CrewProfile;
use App\Services\NotificationDispatcher;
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

        $query->orderByDesc('experience_years');

        if ($request->has('page')) {
            $perPage = min(100, max(1, (int) $request->query('per_page', 15)));
            $paginated = $query->paginate($perPage);
            $items = collect($paginated->items())->map(fn (CrewProfile $p) => $p->makeHidden('contact_phone'));
            return response()->json([
                'data' => $items,
                'meta' => [
                    'current_page' => $paginated->currentPage(),
                    'per_page' => $paginated->perPage(),
                    'total' => $paginated->total(),
                    'last_page' => $paginated->lastPage(),
                ],
            ]);
        }

        $profiles = $query->get()->map(function (CrewProfile $p) {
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

    public function myBookings(Request $request): JsonResponse
    {
        $user = $request->user();
        $myProfileIds = CrewProfile::where('user_id', $user->id)->pluck('id');

        $bookings = CrewBooking::where('organizer_id', $user->id)
            ->orWhereIn('crew_profile_id', $myProfileIds)
            ->orderByDesc('id')
            ->get()
            ->map(function (CrewBooking $b) use ($user) {
                $profile = CrewProfile::find($b->crew_profile_id);
                $revealPhone = $b->status === 'accepted' || ($profile && (int) $profile->user_id === (int) $user->id);
                return [
                    ...$b->toArray(),
                    'crew_name' => $profile?->name,
                    'crew_role' => $profile?->role,
                    'crew_phone' => $revealPhone ? $profile?->contact_phone : null,
                ];
            });

        return response()->json(['data' => $bookings]);
    }

    public function acceptBooking(Request $request, int $id): JsonResponse
    {
        $booking = CrewBooking::findOrFail($id);
        $profile = CrewProfile::findOrFail($booking->crew_profile_id);
        if ((int) $profile->user_id !== (int) $request->user()->id) {
            abort(403, 'Only the assigned crew member can accept this booking.');
        }

        $booking->update(['status' => 'accepted']);
        NotificationDispatcher::notifyUser(
            (int) $booking->organizer_id,
            'crew_booking_accepted',
            'Crew Booking Accepted',
            "{$profile->name} accepted your booking for {$booking->event_date}.",
            ['booking_id' => $booking->id, 'crew_phone' => $profile->contact_phone]
        );

        return response()->json([
            'data' => [
                ...$booking->fresh()->toArray(),
                'crew_phone' => $profile->contact_phone,
            ],
        ]);
    }

    public function declineBooking(Request $request, int $id): JsonResponse
    {
        $booking = CrewBooking::findOrFail($id);
        $profile = CrewProfile::findOrFail($booking->crew_profile_id);
        if ((int) $profile->user_id !== (int) $request->user()->id) {
            abort(403, 'Only the assigned crew member can decline this booking.');
        }

        $booking->update(['status' => 'declined']);
        NotificationDispatcher::notifyUser(
            (int) $booking->organizer_id,
            'crew_booking_declined',
            'Crew Booking Declined',
            "{$profile->name} declined your booking for {$booking->event_date}.",
            ['booking_id' => $booking->id]
        );

        return response()->json(['data' => $booking->fresh()]);
    }
}
