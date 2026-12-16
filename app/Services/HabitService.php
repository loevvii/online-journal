<?php

namespace App\Services;

use App\Models\Habit;
use App\Models\HabitCompletion;
use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

class HabitService
{
    /**
     * Determine whether a habit is scheduled on a local date.
     */
    public function isScheduledOnDate(Habit $habit, CarbonImmutable $date, string $timezone): bool
    {
        if (! in_array($date->dayOfWeek, array_map('intval', $habit->scheduled_weekdays), true)) {
            return false;
        }

        $createdDate = $habit->created_at?->copy()->setTimezone($timezone)->toDateString();

        return $createdDate === null || $date->toDateString() >= $createdDate;
    }

    /**
     * Build the yearly habit contribution heatmap and summary statistics.
     *
     * @return array{
     *     year: int,
     *     weeks: list<array{days: list<array{key: string, scheduled: int, completed: int, level: int, isFuture: bool}|null>}>,
     *     summary: array{totalCompletions: int, completionRate: int, currentStreak: int, bestStreak: int}
     * }
     */
    public function heatmapForYear(User $user, int $year): array
    {
        $timezone = $user->timezone();
        $now = CarbonImmutable::now($timezone);
        $today = $now->startOfDay();
        $year = max(1970, min($year, $now->year));

        $habits = $user->habits()
            ->where('is_active', true)
            ->orderBy('id')
            ->get();

        $activeHabits = [];

        foreach ($habits as $habit) {
            $activeHabits[] = [
                'id' => $habit->id,
                'created' => $habit->created_at?->copy()->setTimezone($timezone)->toDateString() ?? '1970-01-01',
                'weekdays' => array_flip(array_map('intval', $habit->scheduled_weekdays)),
            ];
        }

        $completionKeys = $this->completionKeys($user, array_column($activeHabits, 'id'), $today);

        $yearStart = CarbonImmutable::create($year, 1, 1, 0, 0, 0, $timezone);
        $yearEnd = CarbonImmutable::create($year, 12, 31, 0, 0, 0, $timezone);
        $gridStart = $yearStart->startOfWeek(CarbonInterface::MONDAY);
        $gridEnd = $yearEnd->endOfWeek(CarbonInterface::SUNDAY);

        $weeks = [];
        $totalScheduled = 0;
        $totalCompleted = 0;

        for ($weekStart = $gridStart; $weekStart->lessThanOrEqualTo($gridEnd); $weekStart = $weekStart->addWeek()) {
            $days = [];

            for ($dayIndex = 0; $dayIndex < 7; $dayIndex++) {
                $date = $weekStart->addDays($dayIndex);

                if ($date->year !== $year) {
                    $days[] = null;

                    continue;
                }

                $isFuture = $date->greaterThan($today);
                $dateKey = $date->toDateString();
                $scheduled = 0;
                $completed = 0;

                if (! $isFuture) {
                    $weekday = $date->dayOfWeek;

                    foreach ($activeHabits as $habit) {
                        if (! isset($habit['weekdays'][$weekday]) || $dateKey < $habit['created']) {
                            continue;
                        }

                        $scheduled++;

                        if (isset($completionKeys[$habit['id'].'|'.$dateKey])) {
                            $completed++;
                        }
                    }
                }

                $totalScheduled += $scheduled;
                $totalCompleted += $completed;

                $days[] = [
                    'key' => $dateKey,
                    'scheduled' => $scheduled,
                    'completed' => $completed,
                    'level' => $this->levelFor($scheduled, $completed),
                    'isFuture' => $isFuture,
                ];
            }

            $weeks[] = ['days' => $days];
        }

        $earliestCreated = $activeHabits !== []
            ? min(array_column($activeHabits, 'created'))
            : $today->toDateString();

        return [
            'year' => $year,
            'weeks' => $weeks,
            'summary' => [
                'totalCompletions' => $totalCompleted,
                'completionRate' => $totalScheduled > 0
                    ? (int) round(($totalCompleted / $totalScheduled) * 100)
                    : 0,
                'currentStreak' => $this->currentStreak($activeHabits, $completionKeys, $today),
                'bestStreak' => $this->bestStreak($activeHabits, $completionKeys, $earliestCreated, $today, $timezone),
            ],
        ];
    }

    /**
     * Map completion records to habit/date lookup keys.
     *
     * @param  list<int>  $habitIds
     * @return array<string, true>
     */
    private function completionKeys(User $user, array $habitIds, CarbonImmutable $today): array
    {
        if ($habitIds === []) {
            return [];
        }

        $completions = HabitCompletion::query()
            ->where('user_id', $user->id)
            ->whereIn('habit_id', $habitIds)
            ->whereDate('date', '<=', $today->toDateString())
            ->get(['habit_id', 'date']);

        $keys = [];

        foreach ($completions as $completion) {
            $keys[$completion->habit_id.'|'.$completion->date] = true;
        }

        return $keys;
    }

    /**
     * Map a day's scheduled and completed habit counts to an intensity level.
     */
    private function levelFor(int $scheduled, int $completed): int
    {
        if ($scheduled <= 0 || $completed <= 0) {
            return 0;
        }

        if ($completed >= $scheduled) {
            return 5;
        }

        $percentage = ($completed / $scheduled) * 100;

        if ($percentage <= 25) {
            return 1;
        }

        if ($percentage <= 50) {
            return 2;
        }

        if ($percentage <= 75) {
            return 3;
        }

        return 4;
    }

    /**
     * Calculate the current streak over scheduled habit days.
     *
     * @param  list<array{id: int, created: string, weekdays: array<int, int>}>  $activeHabits
     * @param  array<string, true>  $completionKeys
     */
    private function currentStreak(array $activeHabits, array $completionKeys, CarbonImmutable $today): int
    {
        if ($activeHabits === []) {
            return 0;
        }

        $earliestCreated = min(array_column($activeHabits, 'created'));
        $cursor = $today;
        $streak = 0;
        $allowIncompleteToday = true;

        for ($iteration = 0; $iteration < 3660; $iteration++) {
            $dateKey = $cursor->toDateString();

            if ($dateKey < $earliestCreated) {
                break;
            }

            $weekday = $cursor->dayOfWeek;
            $scheduled = 0;
            $completed = 0;

            foreach ($activeHabits as $habit) {
                if (! isset($habit['weekdays'][$weekday]) || $dateKey < $habit['created']) {
                    continue;
                }

                $scheduled++;

                if (isset($completionKeys[$habit['id'].'|'.$dateKey])) {
                    $completed++;
                }
            }

            if ($scheduled > 0) {
                if ($completed === $scheduled) {
                    $streak++;
                } elseif (! ($allowIncompleteToday && $dateKey === $today->toDateString())) {
                    break;
                }
            }

            $allowIncompleteToday = false;
            $cursor = $cursor->subDay();
        }

        return $streak;
    }

    /**
     * Calculate the best streak across the habit history.
     *
     * @param  list<array{id: int, created: string, weekdays: array<int, int>}>  $activeHabits
     * @param  array<string, true>  $completionKeys
     */
    private function bestStreak(
        array $activeHabits,
        array $completionKeys,
        string $earliestCreated,
        CarbonImmutable $today,
        string $timezone,
    ): int {
        if ($activeHabits === []) {
            return 0;
        }

        $cursor = CarbonImmutable::parse($earliestCreated, $timezone)->startOfDay();
        $best = 0;
        $running = 0;

        while ($cursor->lessThanOrEqualTo($today)) {
            $dateKey = $cursor->toDateString();
            $weekday = $cursor->dayOfWeek;
            $scheduled = 0;
            $completed = 0;

            foreach ($activeHabits as $habit) {
                if (! isset($habit['weekdays'][$weekday]) || $dateKey < $habit['created']) {
                    continue;
                }

                $scheduled++;

                if (isset($completionKeys[$habit['id'].'|'.$dateKey])) {
                    $completed++;
                }
            }

            if ($scheduled > 0) {
                if ($completed === $scheduled) {
                    $running++;
                    $best = max($best, $running);
                } else {
                    $running = 0;
                }
            }

            $cursor = $cursor->addDay();
        }

        return $best;
    }
}
