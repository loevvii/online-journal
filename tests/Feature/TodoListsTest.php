<?php

use App\Enums\TaskPriority;
use App\Models\TodoList;
use App\Models\TodoTask;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('redirects guests from to-do pages to login', function () {
    $this->get(route('todos'))->assertRedirect(route('login'));
});

test('renders todo lists and the selected list tasks', function () {
    $user = User::factory()->create();
    $list = TodoList::factory()->for($user)->create(['name' => 'Work']);
    $task = TodoTask::factory()->forList($list)->create(['title' => 'Ship report']);
    TodoList::factory()->for(User::factory()->create())->create(['name' => 'Other user list']);

    $this->actingAs($user)
        ->get(route('todos'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('todos/index')
            ->has('lists', 1)
            ->where('lists.0.name', 'Work')
            ->where('lists.0.tasksCount', 1)
            ->where('lists.0.pendingCount', 1)
            ->where('selectedList.id', $list->id)
            ->where('selectedList.tasks.0.id', $task->id)
            ->where('filters.status', 'all')
            ->where('filters.sort', 'created')
        );
});

test('creates a todo list and redirects to it', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('todo-lists.store'), [
        'name' => 'Groceries',
        'description' => 'Weekly shopping',
    ]);

    $list = TodoList::firstOrFail();

    $response->assertRedirect(route('todos', ['list' => $list->id]));
    expect($list->user_id)->toBe($user->id)
        ->and($list->name)->toBe('Groceries')
        ->and($list->description)->toBe('Weekly shopping');
});

test('validates todo list creation', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('todo-lists.store'), ['name' => ''])
        ->assertSessionHasErrors('name');

    expect(TodoList::count())->toBe(0);
});

test('renames a todo list and forbids renaming another users list', function () {
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $list = TodoList::factory()->for($owner)->create(['name' => 'Old name']);

    $this->actingAs($owner)
        ->patch(route('todo-lists.update', $list), ['name' => 'New name'])
        ->assertRedirect();

    expect($list->refresh()->name)->toBe('New name');

    $this->actingAs($intruder)
        ->patch(route('todo-lists.update', $list), ['name' => 'Hijacked'])
        ->assertForbidden();

    expect($list->refresh()->name)->toBe('New name');
});

test('deletes a todo list and its tasks', function () {
    $user = User::factory()->create();
    $list = TodoList::factory()->for($user)->create();
    $task = TodoTask::factory()->forList($list)->create();
    $otherList = TodoList::factory()->for(User::factory()->create())->create();

    $this->actingAs($user)
        ->delete(route('todo-lists.destroy', $list))
        ->assertRedirect(route('todos'));

    expect(TodoList::find($list->id))->toBeNull()
        ->and(TodoTask::find($task->id))->toBeNull();

    $this->actingAs($user)
        ->delete(route('todo-lists.destroy', $otherList))
        ->assertForbidden();

    expect(TodoList::find($otherList->id))->not->toBeNull();
});

test('creates a task in a chosen list', function () {
    $user = User::factory()->create();
    $list = TodoList::factory()->for($user)->create();

    $this->actingAs($user)
        ->from(route('todos', ['list' => $list->id]))
        ->post(route('todo-tasks.store'), [
            'todo_list_id' => $list->id,
            'title' => 'Write tests',
            'description' => 'Cover the important paths',
            'priority' => 'high',
            'due_date' => '2026-12-31',
        ])
        ->assertRedirect(route('todos', ['list' => $list->id]));

    $task = TodoTask::firstOrFail();

    expect($task->todo_list_id)->toBe($list->id)
        ->and($task->user_id)->toBe($user->id)
        ->and($task->title)->toBe('Write tests')
        ->and($task->priority)->toBe(TaskPriority::High)
        ->and($task->due_date?->toDateString())->toBe('2026-12-31')
        ->and($task->is_completed)->toBeFalse()
        ->and($task->completed_at)->toBeNull();
});

test('creates a default list when a task has no list', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->from(route('dashboard'))
        ->post(route('todo-tasks.store'), ['title' => 'Quick task'])
        ->assertRedirect(route('dashboard'));

    $list = TodoList::firstOrFail();
    $task = TodoTask::firstOrFail();

    expect($list->name)->toBe('Personal')
        ->and($list->user_id)->toBe($user->id)
        ->and($task->todo_list_id)->toBe($list->id)
        ->and($task->priority)->toBe(TaskPriority::Medium);
});

test('validates task creation and ownership of the chosen list', function () {
    $user = User::factory()->create();
    $otherList = TodoList::factory()->for(User::factory()->create())->create();

    $this->actingAs($user)
        ->post(route('todo-tasks.store'), ['title' => ''])
        ->assertSessionHasErrors('title');

    $this->actingAs($user)
        ->post(route('todo-tasks.store'), [
            'title' => 'Task',
            'todo_list_id' => $otherList->id,
        ])
        ->assertSessionHasErrors('todo_list_id');

    $this->actingAs($user)
        ->post(route('todo-tasks.store'), [
            'title' => 'Task',
            'priority' => 'urgent',
            'due_date' => 'not-a-date',
        ])
        ->assertSessionHasErrors(['priority', 'due_date']);

    expect(TodoTask::count())->toBe(0);
});

test('edits task fields and changes priority and due date', function () {
    $user = User::factory()->create();
    $list = TodoList::factory()->for($user)->create();
    $task = TodoTask::factory()->forList($list)->create(['title' => 'Old task']);

    $this->actingAs($user)
        ->from(route('todos'))
        ->patch(route('todo-tasks.update', $task), [
            'title' => 'Updated task',
            'description' => 'More detail',
            'priority' => 'low',
            'due_date' => '2027-01-15',
        ])
        ->assertRedirect(route('todos'));

    $task->refresh();

    expect($task->title)->toBe('Updated task')
        ->and($task->description)->toBe('More detail')
        ->and($task->priority)->toBe(TaskPriority::Low)
        ->and($task->due_date?->toDateString())->toBe('2027-01-15');
});

test('completes and uncompletes a task', function () {
    $user = User::factory()->create();
    $list = TodoList::factory()->for($user)->create();
    $task = TodoTask::factory()->forList($list)->create(['is_completed' => false]);

    $this->actingAs($user)
        ->patch(route('todo-tasks.update', $task), ['is_completed' => true])
        ->assertRedirect();

    $task->refresh();

    expect($task->is_completed)->toBeTrue()
        ->and($task->completed_at)->not->toBeNull();

    $this->actingAs($user)
        ->patch(route('todo-tasks.update', $task), ['is_completed' => false])
        ->assertRedirect();

    expect($task->refresh()->is_completed)->toBeFalse()
        ->and($task->completed_at)->toBeNull();
});

test('forbids updating or deleting another users task', function () {
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $list = TodoList::factory()->for($owner)->create();
    $task = TodoTask::factory()->forList($list)->create(['title' => 'Original']);

    $this->actingAs($intruder)
        ->patch(route('todo-tasks.update', $task), ['title' => 'Hacked'])
        ->assertForbidden();

    $this->actingAs($intruder)
        ->delete(route('todo-tasks.destroy', $task))
        ->assertForbidden();

    expect($task->refresh()->title)->toBe('Original');
});

test('deletes a task', function () {
    $user = User::factory()->create();
    $list = TodoList::factory()->for($user)->create();
    $task = TodoTask::factory()->forList($list)->create();

    $this->actingAs($user)
        ->delete(route('todo-tasks.destroy', $task))
        ->assertRedirect();

    expect(TodoTask::find($task->id))->toBeNull();
});

test('filters tasks by completed and pending status', function () {
    $user = User::factory()->create();
    $list = TodoList::factory()->for($user)->create();
    $pending = TodoTask::factory()->forList($list)->create(['title' => 'Pending task']);
    $completed = TodoTask::factory()->forList($list)->completed()->create(['title' => 'Done task']);

    $this->actingAs($user)
        ->get(route('todos', ['list' => $list->id, 'status' => 'pending']))
        ->assertInertia(fn (Assert $page) => $page
            ->has('selectedList.tasks', 1)
            ->where('selectedList.tasks.0.id', $pending->id)
            ->where('filters.status', 'pending')
        );

    $this->actingAs($user)
        ->get(route('todos', ['list' => $list->id, 'status' => 'completed']))
        ->assertInertia(fn (Assert $page) => $page
            ->has('selectedList.tasks', 1)
            ->where('selectedList.tasks.0.id', $completed->id)
            ->where('filters.status', 'completed')
        );
});

test('sorts tasks by priority and due date', function () {
    $user = User::factory()->create();
    $list = TodoList::factory()->for($user)->create();
    $low = TodoTask::factory()->forList($list)->create([
        'title' => 'Low',
        'priority' => TaskPriority::Low,
        'due_date' => '2027-02-10',
    ]);
    $high = TodoTask::factory()->forList($list)->create([
        'title' => 'High',
        'priority' => TaskPriority::High,
        'due_date' => '2027-01-05',
    ]);
    $noDue = TodoTask::factory()->forList($list)->create([
        'title' => 'No due',
        'priority' => TaskPriority::Medium,
        'due_date' => null,
    ]);

    $this->actingAs($user)
        ->get(route('todos', ['list' => $list->id, 'sort' => 'priority']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('selectedList.tasks.0.id', $high->id)
            ->where('selectedList.tasks.1.id', $noDue->id)
            ->where('selectedList.tasks.2.id', $low->id)
        );

    $this->actingAs($user)
        ->get(route('todos', ['list' => $list->id, 'sort' => 'due_date']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('selectedList.tasks.0.id', $high->id)
            ->where('selectedList.tasks.1.id', $low->id)
            ->where('selectedList.tasks.2.id', $noDue->id)
        );
});

test('selects a valid own list and ignores another users list id', function () {
    $user = User::factory()->create();
    $firstList = TodoList::factory()->for($user)->create(['name' => 'Alpha']);
    $secondList = TodoList::factory()->for($user)->create(['name' => 'Beta']);
    $otherList = TodoList::factory()->for(User::factory()->create())->create(['name' => 'Other']);

    $this->actingAs($user)
        ->get(route('todos', ['list' => $secondList->id]))
        ->assertInertia(fn (Assert $page) => $page
            ->where('selectedList.id', $secondList->id)
            ->where('filters.list', $secondList->id)
        );

    $this->actingAs($user)
        ->get(route('todos', ['list' => $otherList->id]))
        ->assertInertia(fn (Assert $page) => $page
            ->where('selectedList.id', $firstList->id)
            ->where('filters.list', $firstList->id)
        );
});
