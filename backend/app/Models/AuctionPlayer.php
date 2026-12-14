<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AuctionPlayer extends Model
{
    protected $guarded = [];

    protected $casts = [
        'approved' => 'boolean',
        'stats' => 'array',
    ];

    public function auction(): BelongsTo
    {
        return $this->belongsTo(Auction::class);
    }

    public function soldTeam(): BelongsTo
    {
        return $this->belongsTo(AuctionTeam::class, 'sold_team_id');
    }
}
