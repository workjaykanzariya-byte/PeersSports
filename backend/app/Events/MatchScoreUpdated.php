<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class MatchScoreUpdated implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public readonly int $tournamentId,
        public readonly int $matchId,
        public readonly ?string $courtName,
        public readonly array $payload,
    ) {}

    public function broadcastOn(): array
    {
        $channels = [
            new Channel("tournament.{$this->tournamentId}"),
            new PrivateChannel("match.{$this->matchId}"),
        ];
        if ($this->courtName) {
            $slug = strtolower(preg_replace('/[^a-zA-Z0-9]+/', '-', $this->courtName));
            $channels[] = new Channel("court.{$slug}");
        }
        return $channels;
    }

    public function broadcastAs(): string
    {
        return 'match.score.updated';
    }
}
