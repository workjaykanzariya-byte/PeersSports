<?php

namespace App\Services\Payment;

use Razorpay\Api\Api;

class RazorpayService
{
    private ?Api $client = null;

    public function keyId(): string
    {
        return (string) config('services.razorpay.key_id', '');
    }

    public function createOrder(int $amountPaise, string $receipt, array $notes = []): array
    {
        $keyId = $this->keyId();
        $keySecret = (string) config('services.razorpay.key_secret', '');

        if ($keyId === '' || $keySecret === '') {
            throw new \RuntimeException('Razorpay credentials are not configured in backend .env.');
        }

        $client = $this->client ?? new Api($keyId, $keySecret);
        $order = $client->order->create([
            'receipt' => $receipt,
            'amount' => $amountPaise,
            'currency' => 'INR',
            'notes' => $notes,
        ]);

        return is_array($order) ? $order : $order->toArray();
    }

    public function verifyPaymentSignature(string $orderId, string $paymentId, string $signature): bool
    {
        $secret = (string) config('services.razorpay.key_secret', '');
        if ($secret === '') {
            return false;
        }

        $expected = hash_hmac('sha256', "{$orderId}|{$paymentId}", $secret);
        return hash_equals($expected, $signature);
    }

    public function verifyWebhookSignature(string $rawBody, string $signature): bool
    {
        $webhookSecret = (string) config('services.razorpay.webhook_secret', '');
        if ($webhookSecret === '' || $signature === '') {
            return false;
        }

        $expected = hash_hmac('sha256', $rawBody, $webhookSecret);
        return hash_equals($expected, $signature);
    }
}
