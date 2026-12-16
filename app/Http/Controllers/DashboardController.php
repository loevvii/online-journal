<?php

namespace App\Http\Controllers;

use App\Http\Resources\NoteResource;
use App\Models\TodoTask;
use App\Services\TodoListService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the dashboard with real notes and task statistics.
     */
    public function __invoke(Request $request, TodoListService $todoListService): Response
    {
        $user = $this->authenticatedUser($request);
        $todoListService->ensureDefaultList($user);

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
            ->whereDate('due_date', '<', today()->toDateString())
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
        ]);
    }
}
