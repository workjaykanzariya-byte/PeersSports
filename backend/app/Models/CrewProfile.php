<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CrewProfile extends Model
{
    protected $guarded = [];

    protected $casts = [
        'sports' => 'array',
        'approved' => 'boolean',
    ];
}
