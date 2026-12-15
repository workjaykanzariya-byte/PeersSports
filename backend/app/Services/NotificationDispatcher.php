<?php

namespace App\Services;

use App\Jobs\SendFcmPushJob;
use App\Models\AppNotification;

class NotificationDispatcher
{
    public static function notifyUser(int $userId, string $type, string $title, string $body, array $data = []): AppNotification
    {
        $notification = AppNotification::create([
            'user_id' => $userId,
            'type' => $type,
            'title' => $title,
            'body' => $body,
            'data' => $data,
        ]);

        SendFcmPushJob::dispatch($userId, $title, $body, ['type' => $type, ...$data]);

        return $notification;
    }
}
