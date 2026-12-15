<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class BackfillUserHandlesAndIds extends Command
{
    protected $signature = 'users:backfill-ids';
    protected $description = 'Backfill unique handle and PS-XXXXXX Athlete ID for existing users missing them';

    public function handle(): int
    {
        $updated = 0;
        User::whereNull('handle')
            ->orWhere('handle', '')
            ->orWhereNull('athlete_id')
            ->orWhere('athlete_id', '')
            ->chunkById(100, function ($users) use (&$updated) {
                foreach ($users as $user) {
                    $dirty = false;
                    if (empty($user->handle)) {
                        $base = Str::slug($user->name ?: 'athlete', '_') ?: 'athlete';
                        $candidate = strtolower(substr($base, 0, 24));
                        while (User::where('handle', $candidate)->where('id', '!=', $user->id)->exists()) {
                            $candidate = strtolower(substr($base, 0, 18)) . '_' . random_int(100, 9999);
                        }
                        $user->handle = $candidate;
                        $dirty = true;
                    }
                    if (empty($user->athlete_id)) {
                        do {
                            $code = 'PS-' . strtoupper(Str::random(6));
                        } while (User::where('athlete_id', $code)->where('id', '!=', $user->id)->exists());
                        $user->athlete_id = $code;
                        $dirty = true;
                    }
                    if ($dirty) {
                        $user->save();
                        $updated++;
                    }
                }
            });

        $this->info("Backfilled {$updated} user(s).");
        return self::SUCCESS;
    }
}
