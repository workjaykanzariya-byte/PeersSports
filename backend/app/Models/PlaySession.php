<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlaySession extends Model
{
    protected $guarded = [];

    protected $casts = [
        'starts_at' => 'datetime',
    ];
}
