<?php

namespace App\Services;

use App\Models\Organisation;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;

class OrganisationPermission
{
    public const HIERARCHY = [
        'member' => 1,
        'scorer' => 2,
        'moderator' => 3,
        'admin' => 4,
        'owner' => 5,
    ];

    public static function roleForUser(Organisation $org, ?User $user): ?string
    {
        if (! $user) {
            return null;
        }
        if ((int) $org->owner_id === (int) $user->id) {
            return 'owner';
        }

        return DB::table('organisation_members')
            ->where('organisation_id', $org->id)
            ->where('user_id', $user->id)
            ->value('role');
    }

    public static function hasAtLeast(Organisation $org, ?User $user, string $minRole): bool
    {
        $role = self::roleForUser($org, $user);
        if (! $role) {
            return false;
        }

        return (self::HIERARCHY[$role] ?? 0) >= (self::HIERARCHY[$minRole] ?? 99);
    }

    public static function authorize(Organisation $org, ?User $user, string $minRole): string
    {
        $role = self::roleForUser($org, $user);
        if (! $role || (self::HIERARCHY[$role] ?? 0) < (self::HIERARCHY[$minRole] ?? 99)) {
            throw new AuthorizationException("Requires {$minRole} permission or higher.");
        }

        return $role;
    }
}
