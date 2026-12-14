<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Auction extends Model
{
    protected $guarded = [];

    protected $casts = [
        'starts_at' => 'datetime',
        'timer_ends_at' => 'datetime',
        'increment_slabs' => 'array',
    ];

    public function teams(): HasMany
    {
        return $this->hasMany(AuctionTeam::class);
    }

    public function players(): HasMany
    {
        return $this->hasMany(AuctionPlayer::class);
    }

    public function currentPlayer(): BelongsTo
    {
        return $this->belongsTo(AuctionPlayer::class, 'current_player_id');
    }

    public function bids(): HasMany
    {
        return $this->hasMany(AuctionBid::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(AuctionEvent::class);
    }
}
