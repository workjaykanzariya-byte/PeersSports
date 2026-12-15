<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AuctionPlayer;
use App\Models\Payment;
use App\Models\Registration;
use App\Models\VenueBooking;
use App\Services\Payment\RazorpayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    public function __construct(private readonly RazorpayService $razorpay) {}

    public function config(): JsonResponse
    {
        return response()->json([
            'provider' => 'razorpay',
            'currency' => 'INR',
            'key_id' => $this->razorpay->keyId(),
        ]);
    }

    public function createOrder(Request $request): JsonResponse
    {
        $data = $request->validate([
            'payable_type' => 'required|in:registration,venue_booking,auction_player',
            'payable_id' => 'required|integer',
        ]);

        $user = $request->user('sanctum');
        if (! $user) {
            abort(401, 'Unauthenticated.');
        }

        [$modelClass, $amountInr, $prefill] = match ($data['payable_type']) {
            'registration' => (function () use ($data, $user) {
                $reg = Registration::findOrFail($data['payable_id']);
                $owns = ($reg->user_id && (int) $reg->user_id === (int) $user->id)
                    || (! $reg->user_id && strtolower((string) $reg->email) === strtolower((string) $user->email));
                if (! $owns) {
                    abort(403, 'You do not own this registration.');
                }
                return [Registration::class, (int) $reg->amount_inr, [
                    'name' => $reg->participant_name,
                    'email' => $reg->email,
                    'contact' => $reg->phone,
                ]];
            })(),
            'venue_booking' => (function () use ($data, $user) {
                $booking = VenueBooking::findOrFail($data['payable_id']);
                if ((int) $booking->user_id !== (int) $user->id) {
                    abort(403, 'You do not own this venue booking.');
                }
                return [VenueBooking::class, (int) $booking->amount_inr, []];
            })(),
            'auction_player' => (function () use ($data, $user) {
                $player = AuctionPlayer::with('auction')->findOrFail($data['payable_id']);
                $owns = ($player->user_id && (int) $player->user_id === (int) $user->id)
                    || ((int) ($player->auction?->organizer_id ?? 0) === (int) $user->id);
                if (! $owns) {
                    abort(403, 'You do not own this auction player entry.');
                }
                return [AuctionPlayer::class, (int) ($player->auction?->registration_fee ?? 0), [
                    'name' => $player->name,
                ]];
            })(),
        };

        if ($amountInr <= 0) {
            return response()->json(['message' => 'This item has no payable fee.'], 422);
        }

        $amountPaise = $amountInr * 100;
        $receipt = sprintf('ps_%s_%d_%d', $data['payable_type'], $data['payable_id'], time());

        $order = $this->razorpay->createOrder($amountPaise, $receipt, [
            'payable_type' => $data['payable_type'],
            'payable_id' => (string) $data['payable_id'],
        ]);

        $payment = Payment::create([
            'payable_type' => $modelClass,
            'payable_id' => $data['payable_id'],
            'user_id' => $request->user()?->id,
            'provider' => 'razorpay',
            'razorpay_order_id' => $order['id'],
            'amount_paise' => $amountPaise,
            'currency' => 'INR',
            'status' => 'created',
            'receipt' => $receipt,
            'payload' => $order,
        ]);

        return response()->json([
            'order_id' => $order['id'],
            'amount_paise' => $amountPaise,
            'currency' => 'INR',
            'key_id' => $this->razorpay->keyId(),
            'payment_id' => $payment->id,
            'prefill' => $prefill,
        ]);
    }

    public function verify(Request $request): JsonResponse
    {
        $data = $request->validate([
            'razorpay_order_id' => 'required|string',
            'razorpay_payment_id' => 'required|string',
            'razorpay_signature' => 'required|string',
        ]);

        $payment = Payment::where('razorpay_order_id', $data['razorpay_order_id'])->firstOrFail();

        if (! $this->razorpay->verifyPaymentSignature(
            $data['razorpay_order_id'],
            $data['razorpay_payment_id'],
            $data['razorpay_signature']
        )) {
            if ($payment->status !== 'paid') {
                $payment->update(['status' => 'failed']);
            }
            return response()->json(['message' => 'Invalid Razorpay signature.'], 422);
        }

        $this->markPaid($payment, $data['razorpay_payment_id'], $data['razorpay_signature']);

        return response()->json([
            'status' => 'paid',
            'payment' => $payment->fresh(),
        ]);
    }

    public function webhook(Request $request): JsonResponse
    {
        $rawBody = $request->getContent();
        $signature = (string) $request->header('X-Razorpay-Signature', '');

        if (! $this->razorpay->verifyWebhookSignature($rawBody, $signature)) {
            return response()->json(['message' => 'Invalid webhook signature.'], 401);
        }

        $event = $request->input('event');
        $entity = $request->input('payload.payment.entity', []);
        $orderId = $entity['order_id'] ?? null;
        $paymentId = $entity['id'] ?? null;

        if ($event === 'payment.captured' && $orderId && $paymentId) {
            $payment = Payment::where('razorpay_order_id', $orderId)->first();
            if ($payment && $payment->status !== 'paid') {
                $this->markPaid($payment, $paymentId, $signature);
            }
        }

        return response()->json(['received' => true]);
    }

    private function markPaid(Payment $payment, string $paymentId, string $signature): void
    {
        DB::transaction(function () use ($payment, $paymentId, $signature) {
            $payment->update([
                'razorpay_payment_id' => $paymentId,
                'razorpay_signature' => $signature,
                'status' => 'paid',
                'verified_at' => now(),
            ]);

            $payable = $payment->payable;
            if ($payable instanceof Registration) {
                $payable->update([
                    'payment_status' => 'paid',
                    'status' => 'confirmed',
                ]);
            } elseif ($payable instanceof VenueBooking) {
                $payable->update([
                    'payment_status' => 'paid',
                    'status' => 'confirmed',
                ]);
            } elseif ($payable instanceof AuctionPlayer) {
                $payable->update([
                    'payment_status' => 'paid',
                ]);
            }
        });
    }
}
