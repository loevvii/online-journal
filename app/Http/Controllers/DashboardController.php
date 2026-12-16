<?php

namespace App\Http\Controllers;

use App\Http\Resources\NoteResource;
use App\Models\TodoTask;
use App\Services\CalendarService;
use App\Services\HabitService;
use App\Services\TodoListService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the dashboard with real notes, tasks, habits, and calendar data.
     */
    public function __invoke(
        Request $request,
        TodoListService $todoListService,
        HabitService $habitService,
        CalendarService $calendarService,
    ): Response {
        $user = $this->authenticatedUser($request);
        $todoListService->ensureDefaultList($user);
        $timezone = $user->timezone();
        $today = CarbonImmutable::now($timezone)->toDateString();
        $currentYear = CarbonImmutable::now($timezone)->year;

        $recentNote = $user->notes()
            ->with('category')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->first();

        $tasksQuery = TodoTask::query()->where('user_id', $user->id);
        $total = (clone $tasksQuery)->count();
        $completed = (clone $tasksQuery)->where('is_completed', true)->count();
        $pending = $total - $completed;
        $overdue = (clone $tasksQuery)
            ->where('is_completed', false)
            ->whereNotNull('due_date')
            ->whereDate('due_date', '<', $today)
            ->count();
        $completionRate = $total === 0 ? 0 : (int) round(($completed / $total) * 100);

        $todoLists = $user->todoLists()
            ->orderBy('name')
            ->orderBy('id')
            ->get(['id', 'name'])
            ->map(fn ($list): array => [
                'id' => (int) $list->id,
                'name' => (string) $list->name,
            ])
            ->values()
            ->all();

        $habitData = $habitService->heatmapForYear($user, $currentYear);

        $calendarView = $calendarService->monthView(
            $user,
            $request->filled('calendar_month') ? $request->string('calendar_month')->toString() : null,
            $request->filled('calendar_date') ? $request->string('calendar_date')->toString() : null,
        );

        return Inertia::render('dashboard', [
            'recentNote' => $recentNote !== null
                ? (new NoteResource($recentNote))->resolve($request)
                : null,
            'todoStats' => [
                'total' => $total,
                'completed' => $completed,
                'pending' => $pending,
                'overdue' => $overdue,
                'completionRate' => $completionRate,
            ],
            'todoLists' => $todoLists,
            'habitData' => $habitData,
            'calendar' => [
                'month' => $calendarView['month'],
                'selectedDate' => $calendarView['selectedDate'],
                'today' => $calendarView['today'],
                'activity' => $calendarView['activity'],
            ],
        ]);
    }
}
