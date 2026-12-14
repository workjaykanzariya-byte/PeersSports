<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class VenueBooking extends Model
{
    protected $guarded = [];

    protected $casts = [
        'booking_date' => 'date',
    ];

    public function payments(): MorphMany
    {
        return $this->morphMany(Payment::class, 'payable');
    }
}
