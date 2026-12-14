<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Academy extends Model
{
    protected $guarded = [];

    protected $casts = [
        'batches' => 'array',
    ];
}
