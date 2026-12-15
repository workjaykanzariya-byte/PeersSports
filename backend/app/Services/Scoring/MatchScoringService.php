<?php

namespace App\Services\Scoring;

use App\Events\MatchScoreUpdated;
use App\Models\FixtureMatch;
use App\Models\MatchEvent;

class MatchScoringService
{
    public function recompute(FixtureMatch $match): FixtureMatch
    {
        $match->loadMissing('tournament');
        $sport = strtolower((string) ($match->tournament?->sport ?? 'cricket'));
        $events = MatchEvent::where('match_id', $match->id)->orderBy('seq')->get();

        if ($events->isEmpty()) {
            $match->update([
                'score_a' => null,
                'score_b' => null,
                'score_payload' => null,
                'winner_name' => null,
                'status' => 'scheduled',
            ]);
            return $match->fresh();
        }

        $status = 'live';
        $winner = null;

        if ($sport === 'cricket') {
            $innings = [
                'a' => ['runs' => 0, 'wickets' => 0, 'balls' => 0],
                'b' => ['runs' => 0, 'wickets' => 0, 'balls' => 0],
            ];
            $cur = 'a';
            foreach ($events as $ev) {
                $p = $ev->payload ?? [];
                $side = ($p['side'] ?? $cur) === 'b' ? 'b' : 'a';
                if ($ev->type === 'ball') {
                    $innings[$side]['runs'] += (int) ($p['runs'] ?? 0) + (int) ($p['extra_runs'] ?? 0);
                    if (empty($p['extra_type']) || ! in_array($p['extra_type'], ['wide', 'noball'], true)) {
                        $innings[$side]['balls']++;
                    }
                    if (! empty($p['wicket'])) {
                        $innings[$side]['wickets']++;
                    }
                } elseif ($ev->type === 'wicket') {
                    $innings[$side]['balls']++;
                    $innings[$side]['wickets']++;
                } elseif ($ev->type === 'innings_end') {
                    $cur = 'b';
                } elseif ($ev->type === 'match_end') {
                    $status = 'completed';
                    $winner = $p['winner_name'] ?? null;
                }
            }
            $fmt = fn (array $s) => sprintf('%d/%d (%d.%d)', $s['runs'], $s['wickets'], intdiv($s['balls'], 6), $s['balls'] % 6);
            $scoreA = $fmt($innings['a']);
            $scoreB = $fmt($innings['b']);
            if ($status === 'completed' && ! $winner) {
                $winner = $innings['a']['runs'] >= $innings['b']['runs'] ? $match->participant_a_name : $match->participant_b_name;
            }
            $payload = ['sport' => 'cricket', 'innings' => $innings, 'events_count' => $events->count()];
        } elseif (in_array($sport, ['badminton', 'tennis', 'table_tennis', 'table-tennis', 'pickleball', 'squash', 'padel', 'volleyball'], true)) {
            $pts = ['a' => 0, 'b' => 0];
            $sets = ['a' => 0, 'b' => 0];
            $history = [];
            foreach ($events as $ev) {
                $p = $ev->payload ?? [];
                $side = ($p['side'] ?? 'a') === 'b' ? 'b' : 'a';
                if ($ev->type === 'point') {
                    $pts[$side] += (int) ($p['points'] ?? 1);
                } elseif ($ev->type === 'set_end') {
                    $history[] = "{$pts['a']}-{$pts['b']}";
                    if ($pts['a'] > $pts['b']) {
                        $sets['a']++;
                    } else {
                        $sets['b']++;
                    }
                    $pts = ['a' => 0, 'b' => 0];
                } elseif ($ev->type === 'match_end') {
                    if ($pts['a'] > 0 || $pts['b'] > 0) {
                        $history[] = "{$pts['a']}-{$pts['b']}";
                        if ($pts['a'] > $pts['b']) {
                            $sets['a']++;
                        } else {
                            $sets['b']++;
                        }
                    }
                    $status = 'completed';
                    $winner = $p['winner_name'] ?? null;
                }
            }
            $scoreA = (string) ($sets['a'] > 0 || $sets['b'] > 0 ? $sets['a'] : $pts['a']);
            $scoreB = (string) ($sets['a'] > 0 || $sets['b'] > 0 ? $sets['b'] : $pts['b']);
            if ($status === 'completed' && ! $winner) {
                $winner = $sets['a'] >= $sets['b'] ? $match->participant_a_name : $match->participant_b_name;
            }
            $payload = ['sport' => $sport, 'sets' => $sets, 'points' => $pts, 'set_scores' => $history];
        } else {
            // Football, Kabaddi, Basketball, Carrom, Chess, Race Sports
            $goals = ['a' => 0, 'b' => 0];
            $cards = [];
            foreach ($events as $ev) {
                $p = $ev->payload ?? [];
                $side = ($p['side'] ?? 'a') === 'b' ? 'b' : 'a';
                if (in_array($ev->type, ['goal', 'point', 'score'], true)) {
                    $goals[$side] += (int) ($p['points'] ?? $p['value'] ?? 1);
                } elseif ($ev->type === 'card') {
                    $cards[] = $p;
                } elseif ($ev->type === 'match_end') {
                    $status = 'completed';
                    $winner = $p['winner_name'] ?? null;
                }
            }
            $scoreA = (string) $goals['a'];
            $scoreB = (string) $goals['b'];
            if ($status === 'completed' && ! $winner && $goals['a'] !== $goals['b']) {
                $winner = $goals['a'] > $goals['b'] ? $match->participant_a_name : $match->participant_b_name;
            }
            $payload = ['sport' => $sport, 'score' => $goals, 'cards' => $cards];
        }

        $match->update([
            'score_a' => $scoreA,
            'score_b' => $scoreB,
            'score_payload' => $payload,
            'status' => $status,
            'winner_name' => $winner,
        ]);

        $fresh = $match->fresh();
        broadcast(new MatchScoreUpdated($fresh->tournament_id, $fresh->id, $fresh->court_name, $fresh->toArray()));

        if ($fresh->status === 'completed') {
            $this->advanceKnockoutIfReady($fresh);
        }

        return $fresh;
    }

    public function advanceKnockoutIfReady(FixtureMatch $completedMatch): void
    {
        $tournament = $completedMatch->tournament;
        if (! $tournament || $tournament->format !== 'knockout') {
            return;
        }

        $roundName = (string) $completedMatch->round_name;
        if (stripos($roundName, 'final') !== false && stripos($roundName, 'semi') === false && stripos($roundName, 'quarter') === false) {
            return;
        }

        $roundMatches = FixtureMatch::where('tournament_id', $tournament->id)
            ->where('category_id', $completedMatch->category_id)
            ->where('round_name', $roundName)
            ->orderBy('match_number')
            ->get();

        if ($roundMatches->count() < 2 || $roundMatches->contains(fn ($m) => $m->status !== 'completed' || empty($m->winner_name))) {
            return;
        }

        $nextRoundName = match (true) {
            $roundMatches->count() === 2 => 'Final',
            $roundMatches->count() === 4 => 'Semi-Final',
            $roundMatches->count() === 8 => 'Quarter-Final',
            preg_match('/Round\s+(\d+)/i', $roundName, $m) === 1 => 'Round ' . ((int) $m[1] + 1),
            default => $roundName . ' Next',
        };

        $alreadyExists = FixtureMatch::where('tournament_id', $tournament->id)
            ->where('category_id', $completedMatch->category_id)
            ->where('round_name', $nextRoundName)
            ->exists();

        if ($alreadyExists) {
            return;
        }

        $nextMatchNo = (int) FixtureMatch::where('tournament_id', $tournament->id)->max('match_number') + 1;
        $winners = $roundMatches->pluck('winner_name')->values();

        for ($i = 0; $i < $winners->count(); $i += 2) {
            $a = $winners[$i];
            $b = $winners[$i + 1] ?? 'BYE';
            $isBye = strcasecmp($b, 'BYE') === 0;
            FixtureMatch::create([
                'tournament_id' => $tournament->id,
                'category_id' => $completedMatch->category_id,
                'round_name' => $nextRoundName,
                'match_number' => $nextMatchNo++,
                'court_name' => $isBye ? null : 'Court 1',
                'participant_a_name' => $a,
                'participant_b_name' => $b,
                'status' => $isBye ? 'completed' : 'scheduled',
                'winner_name' => $isBye ? $a : null,
            ]);
        }
    }
}
