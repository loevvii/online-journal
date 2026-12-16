<?php

namespace App\Http\Controllers;

use App\Http\Resources\TodoListResource;
use App\Models\TodoList;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TodoController extends Controller
{
    /**
     * Display the user's to-do lists and the selected list's tasks.
     */
    public function index(Request $request): Response
    {
        $user = $this->authenticatedUser($request);

        $lists = $user->todoLists()
            ->withCount([
                'tasks',
                'tasks as pending_tasks_count' => fn ($query) => $query->where('is_completed', false),
            ])
            ->orderBy('name')
            ->orderBy('id')
            ->get();

        $status = $request->string('status')->toString();

        if (! in_array($status, ['all', 'pending', 'completed'], true)) {
            $status = 'all';
        }

        $sort = $request->string('sort')->toString();

        if (! in_array($sort, ['created', 'priority', 'due_date'], true)) {
            $sort = 'created';
        }

        $selectedList = null;

        if ($lists->isNotEmpty()) {
            $requestedListId = $request->integer('list');
            $selectedListId = $lists->contains('id', $requestedListId)
                ? $requestedListId
                : $lists->first()->id;

            $selectedList = $user->todoLists()
                ->withCount([
                    'tasks',
                    'tasks as pending_tasks_count' => fn ($query) => $query->where('is_completed', false),
                ])
                ->find($selectedListId);

            if ($selectedList instanceof TodoList) {
                $tasksQuery = $selectedList->tasks();

                if ($status === 'pending') {
                    $tasksQuery->where('is_completed', false);
                } elseif ($status === 'completed') {
                    $tasksQuery->where('is_completed', true);
                }

                if ($sort === 'priority') {
                    $tasksQuery
                        ->orderByRaw("CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END")
                        ->orderByDesc('created_at');
                } elseif ($sort === 'due_date') {
                    $tasksQuery
                        ->orderByRaw('CASE WHEN due_date IS NULL THEN 1 ELSE 0 END')
                        ->orderBy('due_date')
                        ->orderByDesc('created_at');
                } else {
                    $tasksQuery->orderByDesc('created_at');
                }

                $selectedList->setRelation('tasks', $tasksQuery->orderByDesc('id')->get());
            }
        }

        return Inertia::render('todos/index', [
            'lists' => TodoListResource::collection($lists)->resolve($request),
            'selectedList' => $selectedList instanceof TodoList
                ? (new TodoListResource($selectedList))->resolve($request)
                : null,
            'filters' => [
                'list' => $selectedList?->id,
                'status' => $status,
                'sort' => $sort,
            ],
        ]);
    }
}
