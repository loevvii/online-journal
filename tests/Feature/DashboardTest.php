<?php

use App\Enums\TaskPriority;
use App\Models\Habit;
use App\Models\HabitCompletion;
use App\Models\Note;
use App\Models\TodoList;
use App\Models\TodoTask;
use App\Models\User;
use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia as Assert;

test('redirects guests from the dashboard to login', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

test('renders the dashboard for authenticated users', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('auth.user.id', $user->id)
            ->where('auth.user.email', $user->email)
            ->where('recentNote', null)
            ->where('todoStats.total', 0)
            ->where('todoStats.completionRate', 0)
            ->has('todoLists', 1)
            ->where('todoLists.0.name', 'Personal')
        );
});

test('shows the most recently created note rather than the most recently updated note', function () {
    $user = User::factory()->create();
    $olderCreated = Note::factory()->for($user)->create(['title' => 'Edited recently']);
    $newerCreated = Note::factory()->for($user)->create(['title' => 'Created recently']);

    $olderCreated->forceFill([
        'created_at' => now()->subDays(2),
        'updated_at' => now(),
    ])->saveQuietly();
    $newerCreated->forceFill([
        'created_at' => now()->subDay(),
        'updated_at' => now()->subDay(),
    ])->saveQuietly();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('recentNote.id', $newerCreated->id)
            ->where('recentNote.title', 'Created recently')
        );
});

test('calculates task statistics scoped to the authenticated user', function () {
    $user = User::factory()->create();
    $list = TodoList::factory()->for($user)->create();
    TodoTask::factory()->forList($list)->create([
        'title' => 'Pending',
        'due_date' => '2020-01-01',
        'is_completed' => false,
    ]);
    TodoTask::factory()->forList($list)->create([
        'title' => 'Upcoming',
        'due_date' => now()->addWeek()->toDateString(),
        'is_completed' => false,
    ]);
    TodoTask::factory()->forList($list)->completed()->create([
        'title' => 'Done',
        'is_completed' => true,
    ]);
    TodoTask::factory()->forList($list)->completed()->create([
        'title' => 'Done overdue',
        'due_date' => '2020-01-01',
        'is_completed' => true,
    ]);

    $otherList = TodoList::factory()->for(User::factory()->create())->create();
    TodoTask::factory()->forList($otherList)->create(['title' => 'Other user task']);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('todoStats.total', 4)
            ->where('todoStats.completed', 2)
            ->where('todoStats.pending', 2)
            ->where('todoStats.overdue', 1)
            ->where('todoStats.completionRate', 50)
        );
});

test('quick note creation updates the recently created note and provides a link', function () {
    $user = User::factory()->create();
    Note::factory()->for($user)->create(['title' => 'Older note']);

    $response = $this->actingAs($user)
        ->from(route('dashboard'))
        ->post(route('notes.store'), [
            'title' => 'Dashboard note',
            'content' => 'Created from the dashboard.',
        ]);

    $response->assertRedirect(route('dashboard'));
    $response->assertSessionHas('created_note');

    $createdNote = Note::where('title', 'Dashboard note')->firstOrFail();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('recentNote.id', $createdNote->id)
            ->where('recentNote.title', 'Dashboard note')
        );
});

test('quick task creation updates dashboard statistics and uses the chosen list', function () {
    $user = User::factory()->create();
    $list = TodoList::factory()->for($user)->create(['name' => 'Home']);

    $response = $this->actingAs($user)
        ->from(route('dashboard'))
        ->post(route('todo-tasks.store'), [
            'title' => 'Take out trash',
            'due_date' => '2020-02-02',
            'todo_list_id' => $list->id,
        ]);

    $response->assertRedirect(route('dashboard'));

    $task = TodoTask::where('title', 'Take out trash')->firstOrFail();

    expect($task->todo_list_id)->toBe($list->id)
        ->and($task->priority)->toBe(TaskPriority::Medium);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('todoStats.total', 1)
            ->where('todoStats.pending', 1)
            ->where('todoStats.overdue', 1)
            ->where('todoStats.completed', 0)
            ->where('todoLists.0.name', 'Home')
        );
});

test('dashboard habit statistics and heatmap use authenticated user data', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC'));
    $user = User::factory()->create();
    $habit = Habit::factory()->for($user)->scheduledOn([3])->create([
        'name' => 'Dashboard habit',
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);
    HabitCompletion::factory()->forHabit($habit, '2026-12-16')->create();

    $otherUser = User::factory()->create();
    $otherHabit = Habit::factory()->for($otherUser)->create([
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);
    HabitCompletion::factory()->forHabit($otherHabit, '2026-12-16')->create();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('habitData.year', 2026)
            ->where('habitData.summary.totalCompletions', 1)
            ->where('habitData.summary.currentStreak', 1)
            ->where('habitData.summary.bestStreak', 1)
            ->has('habitData.weeks')
            ->where('calendar.month', '2026-12')
            ->where('calendar.activity.2026-12-16.habits', 1)
        );
});

test('can create a to-do list from the dashboard without leaving it', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->from(route('dashboard'))
        ->post(route('todo-lists.store'), [
            'name' => 'Errands',
            'description' => '',
            'stay_on_page' => true,
        ]);

    $response->assertRedirect(route('dashboard'))
        ->assertSessionHas('success', 'List created.');

    $this->assertDatabaseHas('todo_lists', [
        'user_id' => $user->id,
        'name' => 'Errands',
    ]);
});

test('dashboard calendar month navigation returns real activity', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC'));
    $user = User::factory()->create();
    $note = Note::factory()->for($user)->create(['title' => 'November note']);
    $note->forceFill(['created_at' => CarbonImmutable::parse('2026-11-05 10:00:00', 'UTC')])->saveQuietly();

    $this->actingAs($user)
        ->get(route('dashboard', ['calendar_month' => '2026-11', 'calendar_date' => '2026-11-05']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('calendar.month', '2026-11')
            ->where('calendar.selectedDate', '2026-11-05')
            ->where('calendar.activity.2026-11-05.notes', 1)
        );
});
