<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CrewProfile extends Model
{
    protected $guarded = [];

    protected $casts = [
        'sports' => 'array',
        'languages' => 'array',
        'approved' => 'boolean',
        'negotiable' => 'boolean',
        'consent_public' => 'boolean',
    ];
}
