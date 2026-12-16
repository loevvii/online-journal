<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTodoListRequest;
use App\Http\Requests\UpdateTodoListRequest;
use App\Models\TodoList;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class TodoListController extends Controller
{
    /**
     * Store a new to-do list.
     */
    public function store(StoreTodoListRequest $request): RedirectResponse
    {
        $user = $this->authenticatedUser($request);
        $validated = $request->validated();

        /** @var TodoList $todoList */
        $todoList = $user->todoLists()->create([
            'name' => trim((string) $validated['name']),
            'description' => $validated['description'] ?? null,
        ]);

        if ($request->boolean('stay_on_page')) {
            return redirect()->back()->with('success', 'List created.');
        }

        return redirect()
            ->route('todos', ['list' => $todoList->id])
            ->with('success', 'List created.');
    }

    /**
     * Update a to-do list.
     */
    public function update(UpdateTodoListRequest $request, TodoList $todoList): RedirectResponse
    {
        $validated = $request->validated();
        $updates = [];

        if (array_key_exists('name', $validated)) {
            $updates['name'] = trim((string) $validated['name']);
        }

        if (array_key_exists('description', $validated)) {
            $updates['description'] = $validated['description'];
        }

        if ($updates !== []) {
            $todoList->update($updates);
        }

        return redirect()->back()->with('success', 'List updated.');
    }

    /**
     * Delete a to-do list and its tasks.
     */
    public function destroy(TodoList $todoList): RedirectResponse
    {
        Gate::authorize('delete', $todoList);

        $todoList->delete();

        return redirect()->route('todos')->with('success', 'List deleted.');
    }
}
