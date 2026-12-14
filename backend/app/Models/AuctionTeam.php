<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AuctionTeam extends Model
{
    protected $guarded = [];

    public function auction(): BelongsTo
    {
        return $this->belongsTo(Auction::class);
    }

    public function players(): HasMany
    {
        return $this->hasMany(AuctionPlayer::class, 'sold_team_id');
    }
}
