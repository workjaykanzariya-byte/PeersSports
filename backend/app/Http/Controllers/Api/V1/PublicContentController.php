<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Academy;
use App\Models\Certificate;
use App\Models\Faq;
use App\Models\FixtureMatch;
use App\Models\Inquiry;
use App\Models\PlaySession;
use App\Models\Tournament;
use App\Models\Venue;
use App\Models\VenueBooking;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class PublicContentController extends Controller
{
    public function faqs(): JsonResponse
    {
        return response()->json(['data' => Faq::orderBy('sort_order')->get()]);
    }

    public function submitInquiry(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => 'required|in:demo,contact',
            'name' => 'required|string|max:120',
            'email' => 'required|email',
            'phone' => 'nullable|string|max:30',
            'organisation' => 'nullable|string|max:140',
            'sport' => 'nullable|string|max:60',
            'message' => 'nullable|string|max:2000',
        ]);

        $inquiry = Inquiry::create($data);
        return response()->json(['data' => $inquiry, 'message' => 'Submitted successfully.'], 201);
    }

    public function stats(): JsonResponse
    {
        return response()->json([
            'tournaments_created' => Tournament::count(),
            'matches_scored' => FixtureMatch::where('status', 'completed')->count(),
            'play_sessions' => PlaySession::count(),
        ]);
    }

    public function academies(): JsonResponse
    {
        return response()->json(['data' => Academy::all()]);
    }

    public function venues(): JsonResponse
    {
        return response()->json(['data' => Venue::all()]);
    }

    public function bookVenue(Request $request, int $id): JsonResponse
    {
        $venue = Venue::findOrFail($id);
        $data = $request->validate([
            'court_name' => 'required|string|max:60',
            'booking_date' => 'required|date|after_or_equal:today',
            'time_slot' => 'required|string|max:40',
        ]);

        $overlap = VenueBooking::where('venue_id', $venue->id)
            ->where('court_name', $data['court_name'])
            ->whereDate('booking_date', $data['booking_date'])
            ->where('time_slot', $data['time_slot'])
            ->where('status', '!=', 'cancelled')
            ->exists();

        if ($overlap) {
            throw ValidationException::withMessages([
                'time_slot' => 'This court and time slot is already booked.',
            ]);
        }

        $booking = VenueBooking::create([
            'venue_id' => $venue->id,
            'user_id' => $request->user()?->id,
            'court_name' => $data['court_name'],
            'booking_date' => $data['booking_date'],
            'time_slot' => $data['time_slot'],
            'amount_inr' => (int) $venue->hourly_rate_inr,
            'payment_status' => 'unpaid',
            'status' => 'pending',
        ]);

        return response()->json(['data' => $booking], 201);
    }

    public function playSessions(): JsonResponse
    {
        return response()->json(['data' => PlaySession::orderBy('starts_at')->get()]);
    }

    public function verifyCertificate(string $code): JsonResponse
    {
        $cert = Certificate::where('verification_code', strtoupper(trim($code)))->firstOrFail();
        $tournament = Tournament::find($cert->tournament_id);

        return response()->json([
            'data' => [
                'verification_code' => $cert->verification_code,
                'recipient_name' => $cert->recipient_name,
                'achievement' => $cert->achievement,
                'issued_at' => $cert->issued_at,
                'tournament' => $tournament ? [
                    'title' => $tournament->title,
                    'slug' => $tournament->slug,
                    'sport' => $tournament->sport,
                    'city' => $tournament->city,
                ] : null,
            ],
        ]);
    }

    public function certificatePdf(string $code)
    {
        $normalized = strtoupper(trim($code));
        $cert = Certificate::where('verification_code', $normalized)->firstOrFail();
        $tournament = Tournament::find($cert->tournament_id);

        $html = view('certificates.template', [
            'certificate' => $cert,
            'tournament' => $tournament,
        ])->render();

        return Pdf::loadHTML($html)->setPaper('a4', 'landscape')->download("peers-sports-{$normalized}.pdf");
    }
}
