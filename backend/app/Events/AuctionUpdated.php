<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AuctionUpdated implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public readonly int $auctionId,
        public readonly string $eventType,
        public readonly array $payload,
    ) {}

    public function broadcastOn(): array
    {
        return [
            new Channel("auction.{$this->auctionId}"),
            new PrivateChannel("auction.{$this->auctionId}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'auction.updated';
    }
}
