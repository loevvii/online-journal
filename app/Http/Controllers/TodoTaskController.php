<?php

namespace App\Http\Controllers;

use App\Enums\TaskPriority;
use App\Http\Requests\StoreTodoTaskRequest;
use App\Http\Requests\UpdateTodoTaskRequest;
use App\Models\TodoTask;
use App\Services\TodoListService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class TodoTaskController extends Controller
{
    /**
     * Store a new task.
     */
    public function store(StoreTodoTaskRequest $request, TodoListService $todoListService): RedirectResponse
    {
        $user = $this->authenticatedUser($request);
        $validated = $request->validated();

        if (isset($validated['todo_list_id'])) {
            $todoList = $user->todoLists()->findOrFail((int) $validated['todo_list_id']);
        } else {
            $todoList = $todoListService->ensureDefaultList($user);
        }

        $isCompleted = (bool) ($validated['is_completed'] ?? false);

        $todoList->tasks()->create([
            'user_id' => $user->id,
            'title' => trim((string) $validated['title']),
            'description' => $validated['description'] ?? null,
            'priority' => $validated['priority'] ?? TaskPriority::Medium->value,
            'due_date' => $validated['due_date'] ?? null,
            'is_completed' => $isCompleted,
            'completed_at' => $isCompleted ? now() : null,
        ]);

        return redirect()->back()->with('success', 'Task created.');
    }

    /**
     * Update a task.
     */
    public function update(UpdateTodoTaskRequest $request, TodoTask $todoTask): RedirectResponse
    {
        $validated = $request->validated();
        $updates = [];

        if (array_key_exists('title', $validated)) {
            $updates['title'] = trim((string) $validated['title']);
        }

        if (array_key_exists('description', $validated)) {
            $updates['description'] = $validated['description'];
        }

        if (array_key_exists('priority', $validated)) {
            $updates['priority'] = $validated['priority'];
        }

        if (array_key_exists('due_date', $validated)) {
            $updates['due_date'] = $validated['due_date'];
        }

        if (array_key_exists('is_completed', $validated)) {
            $isCompleted = (bool) $validated['is_completed'];
            $updates['is_completed'] = $isCompleted;
            $updates['completed_at'] = $isCompleted
                ? ($todoTask->completed_at ?? now())
                : null;
        }

        if ($updates !== []) {
            $todoTask->update($updates);
        }

        return redirect()->back();
    }

    /**
     * Delete a task.
     */
    public function destroy(TodoTask $todoTask): RedirectResponse
    {
        Gate::authorize('delete', $todoTask);

        $todoTask->delete();

        return redirect()->back()->with('success', 'Task deleted.');
    }
}
