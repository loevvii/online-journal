<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreHabitRequest;
use App\Http\Requests\UpdateHabitRequest;
use App\Http\Resources\HabitResource;
use App\Models\Habit;
use App\Models\HabitCompletion;
use App\Services\HabitService;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class HabitController extends Controller
{
    /**
     * Display the habit tracker page.
     */
    public function index(Request $request, HabitService $habitService): Response
    {
        $user = $this->authenticatedUser($request);
        $timezone = $user->timezone();
        $now = CarbonImmutable::now($timezone);
        $today = $now->toDateString();
        $currentYear = $now->year;

        $requestedDate = $request->string('date')->toString();
        $selectedDate = $this->isValidDate($requestedDate) ? $requestedDate : $today;

        if ($selectedDate > $today) {
            $selectedDate = $today;
        }

        $year = $request->integer('year');

        if ($year < 1970 || $year > $currentYear) {
            $year = (int) substr($selectedDate, 0, 4);
        }

        $selectedDateCarbon = CarbonImmutable::parse($selectedDate, $timezone)->startOfDay();

        $earliestHabit = $user->habits()->min('created_at');
        $earliestYear = is_string($earliestHabit)
            ? CarbonImmutable::parse($earliestHabit)->setTimezone($timezone)->year
            : $currentYear;
        $firstYear = max(1970, min($earliestYear, $currentYear - 1));
        $availableYears = range($firstYear, $currentYear);

        $habits = $user->habits()
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->orderBy('id')
            ->get();

        $completions = HabitCompletion::query()
            ->where('user_id', $user->id)
            ->whereIn('habit_id', $habits->modelKeys())
            ->orderByDesc('date')
            ->get(['habit_id', 'date']);

        /** @var array<int, list<string>> $datesByHabit */
        $datesByHabit = [];
        /** @var array<int, true> $completedSelectedDate */
        $completedSelectedDate = [];

        foreach ($completions as $completion) {
            $dateKey = $completion->date;
            $datesByHabit[$completion->habit_id][] = $dateKey;

            if ($dateKey === $selectedDate) {
                $completedSelectedDate[$completion->habit_id] = true;
            }
        }

        $habitData = $habits
            ->map(function (Habit $habit) use (
                $request,
                $habitService,
                $selectedDateCarbon,
                $timezone,
                $datesByHabit,
                $completedSelectedDate,
            ): array {
                $dates = $datesByHabit[$habit->id] ?? [];

                return [
                    ...(new HabitResource($habit))->resolve($request),
                    'isScheduledOnDate' => $habit->is_active
                        && $habitService->isScheduledOnDate($habit, $selectedDateCarbon, $timezone),
                    'isCompletedOnDate' => isset($completedSelectedDate[$habit->id]),
                    'completionsCount' => count($dates),
                    'recentCompletions' => array_slice($dates, 0, 5),
                ];
            })
            ->values()
            ->all();

        return Inertia::render('habits/index', [
            'habits' => $habitData,
            'heatmap' => $habitService->heatmapForYear($user, $year),
            'availableYears' => $availableYears,
            'selectedDate' => $selectedDate,
            'today' => $today,
            'filters' => [
                'year' => $year,
                'date' => $selectedDate,
            ],
        ]);
    }

    /**
     * Store a new habit.
     */
    public function store(StoreHabitRequest $request): RedirectResponse
    {
        $user = $this->authenticatedUser($request);
        $validated = $request->validated();

        $weekdays = array_values(array_unique(array_map('intval', $validated['scheduled_weekdays'])));
        sort($weekdays);

        $user->habits()->create([
            'name' => trim((string) $validated['name']),
            'description' => $validated['description'] ?? null,
            'color' => $validated['color'],
            'scheduled_weekdays' => $weekdays,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return redirect()->back()->with('success', 'Habit created.');
    }

    /**
     * Update a habit.
     */
    public function update(UpdateHabitRequest $request, Habit $habit): RedirectResponse
    {
        $validated = $request->validated();
        $updates = [];

        if (array_key_exists('name', $validated)) {
            $updates['name'] = trim((string) $validated['name']);
        }

        if (array_key_exists('description', $validated)) {
            $updates['description'] = $validated['description'];
        }

        if (array_key_exists('color', $validated)) {
            $updates['color'] = $validated['color'];
        }

        if (array_key_exists('scheduled_weekdays', $validated)) {
            $weekdays = array_values(array_unique(array_map('intval', $validated['scheduled_weekdays'])));
            sort($weekdays);
            $updates['scheduled_weekdays'] = $weekdays;
        }

        if (array_key_exists('is_active', $validated)) {
            $updates['is_active'] = (bool) $validated['is_active'];
        }

        if ($updates !== []) {
            $habit->update($updates);
        }

        return redirect()->back()->with('success', 'Habit updated.');
    }

    /**
     * Delete a habit and its completions.
     */
    public function destroy(Habit $habit): RedirectResponse
    {
        Gate::authorize('delete', $habit);

        $habit->delete();

        return redirect()->back()->with('success', 'Habit deleted.');
    }

    /**
     * Check whether a string is a valid YYYY-MM-DD date.
     */
    private function isValidDate(string $date): bool
    {
        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $date) !== 1) {
            return false;
        }

        return checkdate((int) substr($date, 5, 2), (int) substr($date, 8, 2), (int) substr($date, 0, 4));
    }
}
