<?php

use App\Models\Habit;
use App\Models\HabitCompletion;
use App\Models\Note;
use App\Models\TodoList;
use App\Models\TodoTask;
use App\Models\User;
use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia as Assert;

test('redirects guests from calendar to login', function () {
    $this->get(route('calendar'))->assertRedirect(route('login'));
});

test('renders calendar activity and agenda from user notes tasks and habits', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC'));
    $user = User::factory()->create();

    $note = Note::factory()->for($user)->create(['title' => 'Calendar note']);
    $note->forceFill(['created_at' => CarbonImmutable::parse('2026-12-16 09:00:00', 'UTC')])->saveQuietly();

    $list = TodoList::factory()->for($user)->create(['name' => 'Work']);
    $task = TodoTask::factory()->forList($list)->create([
        'title' => 'Calendar task',
        'due_date' => '2026-12-16',
    ]);

    $habit = Habit::factory()->for($user)->scheduledOn([3])->create([
        'name' => 'Calendar habit',
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);
    HabitCompletion::factory()->forHabit($habit, '2026-12-16')->create();

    $otherUser = User::factory()->create();
    Note::factory()->for($otherUser)->create(['title' => 'Other note']);
    $otherList = TodoList::factory()->for($otherUser)->create();
    TodoTask::factory()->forList($otherList)->create([
        'title' => 'Other task',
        'due_date' => '2026-12-16',
    ]);
    $otherHabit = Habit::factory()->for($otherUser)->create([
        'name' => 'Other habit',
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);
    HabitCompletion::factory()->forHabit($otherHabit, '2026-12-16')->create();

    $this->actingAs($user)
        ->get(route('calendar', ['month' => '2026-12', 'date' => '2026-12-16']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('calendar/index')
            ->where('calendar.month', '2026-12')
            ->where('calendar.selectedDate', '2026-12-16')
            ->where('calendar.today', '2026-12-16')
            ->where('calendar.activity.2026-12-16.notes', 1)
            ->where('calendar.activity.2026-12-16.tasks', 1)
            ->where('calendar.activity.2026-12-16.habits', 1)
            ->where('agenda.date', '2026-12-16')
            ->has('agenda.notes', 1)
            ->where('agenda.notes.0.title', $note->title)
            ->has('agenda.tasks', 1)
            ->where('agenda.tasks.0.title', $task->title)
            ->where('agenda.tasks.0.listName', 'Work')
            ->has('agenda.habits', 1)
            ->where('agenda.habits.0.name', 'Calendar habit')
            ->where('agenda.habits.0.scheduled', true)
            ->where('agenda.habits.0.completed', true)
        );
});

test('supports calendar month and date navigation', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC'));
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('calendar', ['month' => '2026-11']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('calendar.month', '2026-11')
            ->where('calendar.selectedDate', '2026-11-01')
            ->where('agenda.date', '2026-11-01')
        );

    $this->actingAs($user)
        ->get(route('calendar', ['month' => '2025-06', 'date' => '2025-06-15']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('calendar.month', '2025-06')
            ->where('calendar.selectedDate', '2025-06-15')
            ->where('agenda.date', '2025-06-15')
        );
});

test('aggregates calendar dates using the users timezone', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
    $user = User::factory()->withTimezone('America/New_York')->create();

    // 02:00 UTC on Dec 17 is 21:00 on Dec 16 in New York.
    $note = Note::factory()->for($user)->create(['title' => 'Late night note']);
    $note->forceFill(['created_at' => CarbonImmutable::parse('2026-12-17 02:00:00', 'UTC')])->saveQuietly();

    $this->actingAs($user)
        ->get(route('calendar', ['month' => '2026-12', 'date' => '2026-12-16']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('calendar.activity.2026-12-16.notes', 1)
            ->where('agenda.notes.0.title', 'Late night note')
        );
});

test('shows scheduled habits in agenda even when not completed', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC')); // Wednesday
    $user = User::factory()->create();
    Habit::factory()->for($user)->scheduledOn([3])->create([
        'name' => 'Pending habit',
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);

    $this->actingAs($user)
        ->get(route('calendar', ['month' => '2026-12', 'date' => '2026-12-16']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('agenda.habits', 1)
            ->where('agenda.habits.0.name', 'Pending habit')
            ->where('agenda.habits.0.scheduled', true)
            ->where('agenda.habits.0.completed', false)
            ->where('calendar.activity', [])
        );
});

test('falls back to a valid month and date for malformed query values', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC'));
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('calendar', ['month' => 'bad', 'date' => 'not-a-date']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('calendar.month', '2026-12')
            ->where('calendar.selectedDate', '2026-12-16')
        );
});
