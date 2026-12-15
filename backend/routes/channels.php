<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('auction.{id}', function ($user, int $id) {
    return $user !== null;
});

Broadcast::channel('match.{id}', function ($user, int $id) {
    return $user !== null;
});

Broadcast::channel('user.{id}', function ($user, int $id) {
    return $user !== null && (int) $user->id === (int) $id;
});
