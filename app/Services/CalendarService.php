<?php

namespace App\Services;

use App\Models\HabitCompletion;
use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

class CalendarService
{
    public function __construct(private HabitService $habitService) {}

    /**
     * Build the calendar month activity map and selected-date agenda.
     *
     * @return array{
     *     month: string,
     *     selectedDate: string,
     *     today: string,
     *     activity: array<string, array<string, int>>,
     *     agenda: array{
     *         date: string,
     *         notes: array<int, array{id: int, title: string, category: string|null, createdAt: string|null}>,
     *         tasks: array<int, array{id: int, title: string, priority: string, isCompleted: bool, todoListId: int, listName: string|null}>,
     *         habits: array<int, array{id: int, name: string, color: string, scheduled: bool, completed: bool}>
     *     }
     * }
     */
    public function monthView(User $user, ?string $month = null, ?string $selectedDate = null): array
    {
        $timezone = $user->timezone();
        $now = CarbonImmutable::now($timezone);
        $today = $now->toDateString();
        $currentMonth = $now->format('Y-m');

        $normalizedMonth = $this->normalizeMonth($month) ?? $currentMonth;
        $normalizedDate = $this->normalizeDate($selectedDate);

        if ($normalizedDate !== null) {
            $normalizedMonth = substr($normalizedDate, 0, 7);
        } else {
            $normalizedDate = $normalizedMonth === $currentMonth ? $today : $normalizedMonth.'-01';
        }

        $monthStart = CarbonImmutable::parse($normalizedMonth.'-01', $timezone)->startOfDay();
        $monthEnd = $monthStart->endOfMonth()->startOfDay();
        $gridStart = $monthStart->startOfWeek(CarbonInterface::SUNDAY);
        $gridEnd = $monthEnd->endOfWeek(CarbonInterface::SATURDAY);
        $gridStartKey = $gridStart->toDateString();
        $gridEndKey = $gridEnd->toDateString();

        $notes = $user->notes()
            ->whereBetween('created_at', [
                $gridStart->startOfDay()->utc(),
                $gridEnd->endOfDay()->utc(),
            ])
            ->with('category:id,name')
            ->orderBy('created_at')
            ->get(['id', 'user_id', 'category_id', 'title', 'created_at']);

        $tasks = $user->todoTasks()
            ->whereNotNull('due_date')
            ->whereBetween('due_date', [$gridStartKey, $gridEndKey])
            ->with('todoList:id,name')
            ->orderBy('title')
            ->get();

        $activeHabits = $user->habits()
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        $completions = HabitCompletion::query()
            ->where('user_id', $user->id)
            ->whereBetween('date', [$gridStartKey, $gridEndKey])
            ->with('habit:id,name,color,user_id')
            ->get();

        $activity = [];
        $addActivity = function (string $key, string $type) use (&$activity): void {
            if (! isset($activity[$key])) {
                $activity[$key] = ['notes' => 0, 'tasks' => 0, 'habits' => 0];
            }

            $activity[$key][$type]++;
        };

        foreach ($notes as $note) {
            if ($note->created_at !== null) {
                $addActivity($note->created_at->copy()->setTimezone($timezone)->toDateString(), 'notes');
            }
        }

        foreach ($tasks as $task) {
            if ($task->due_date !== null) {
                $addActivity($task->due_date->toDateString(), 'tasks');
            }
        }

        foreach ($completions as $completion) {
            $addActivity($completion->date, 'habits');
        }

        $activity = array_filter(
            $activity,
            fn (array $counts): bool => $counts['notes'] + $counts['tasks'] + $counts['habits'] > 0,
        );

        $selectedDateCarbon = CarbonImmutable::parse($normalizedDate, $timezone)->startOfDay();

        $agendaNotes = $notes
            ->filter(fn ($note): bool => $note->created_at?->copy()->setTimezone($timezone)->toDateString() === $normalizedDate)
            ->map(fn ($note): array => [
                'id' => $note->id,
                'title' => $note->title,
                'category' => $note->category?->name,
                'createdAt' => $note->created_at?->toISOString(),
            ])
            ->values()
            ->all();

        $agendaTasks = $tasks
            ->filter(fn ($task): bool => $task->due_date?->toDateString() === $normalizedDate)
            ->map(fn ($task): array => [
                'id' => $task->id,
                'title' => $task->title,
                'priority' => $task->priority->value,
                'isCompleted' => $task->is_completed,
                'todoListId' => $task->todo_list_id,
                'listName' => $task->todoList->name,
            ])
            ->values()
            ->all();

        /** @var array<int, array{id: int, name: string, color: string, scheduled: bool, completed: bool}> $agendaHabits */
        $agendaHabits = [];

        foreach ($activeHabits as $habit) {
            if (! $this->habitService->isScheduledOnDate($habit, $selectedDateCarbon, $timezone)) {
                continue;
            }

            $agendaHabits[$habit->id] = [
                'id' => $habit->id,
                'name' => $habit->name,
                'color' => $habit->color,
                'scheduled' => true,
                'completed' => false,
            ];
        }

        foreach ($completions as $completion) {
            if ($completion->date !== $normalizedDate) {
                continue;
            }

            $habit = $completion->habit;

            $existing = $agendaHabits[$habit->id] ?? [
                'id' => $habit->id,
                'name' => $habit->name,
                'color' => $habit->color,
                'scheduled' => false,
                'completed' => false,
            ];

            $agendaHabits[$habit->id] = [
                ...$existing,
                'completed' => true,
            ];
        }

        $agendaHabits = Collection::make($agendaHabits)
            ->sortBy('name')
            ->values()
            ->all();

        return [
            'month' => $normalizedMonth,
            'selectedDate' => $normalizedDate,
            'today' => $today,
            'activity' => $activity,
            'agenda' => [
                'date' => $normalizedDate,
                'notes' => $agendaNotes,
                'tasks' => $agendaTasks,
                'habits' => $agendaHabits,
            ],
        ];
    }

    /**
     * Validate a YYYY-MM month string.
     */
    private function normalizeMonth(?string $month): ?string
    {
        if ($month === null || preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $month) !== 1) {
            return null;
        }

        return $month;
    }

    /**
     * Validate a YYYY-MM-DD date string.
     */
    private function normalizeDate(?string $date): ?string
    {
        if ($date === null || preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $date) !== 1) {
            return null;
        }

        return checkdate((int) substr($date, 5, 2), (int) substr($date, 8, 2), (int) substr($date, 0, 4))
            ? $date
            : null;
    }
}
