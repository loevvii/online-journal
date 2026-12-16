<?php

use App\Models\Habit;
use App\Models\HabitCompletion;
use App\Models\User;
use App\Services\HabitService;
use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia as Assert;

test('redirects guests from habits to login', function () {
    $this->get(route('habits'))->assertRedirect(route('login'));
});

test('creates a habit with schedule and color', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('habits.store'), [
        'name' => 'Morning stretch',
        'description' => 'Five minutes of stretching',
        'color' => '#0ea5e9',
        'scheduled_weekdays' => [5, 1, 3],
    ]);

    $response->assertRedirect();

    $habit = Habit::firstOrFail();

    expect($habit->user_id)->toBe($user->id)
        ->and($habit->name)->toBe('Morning stretch')
        ->and($habit->description)->toBe('Five minutes of stretching')
        ->and($habit->color)->toBe('#0ea5e9')
        ->and($habit->scheduled_weekdays)->toBe([1, 3, 5])
        ->and($habit->is_active)->toBeTrue();
});

test('validates habit creation', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('habits.store'), [
            'name' => '',
            'color' => 'green',
            'scheduled_weekdays' => [],
        ])
        ->assertSessionHasErrors(['name', 'color', 'scheduled_weekdays']);

    $this->actingAs($user)
        ->post(route('habits.store'), [
            'name' => 'Habit',
            'color' => '#10b981',
            'scheduled_weekdays' => [1, 1, 8],
        ])
        ->assertSessionHasErrors(['scheduled_weekdays.1', 'scheduled_weekdays.2']);

    expect(Habit::count())->toBe(0);
});

test('updates, archives, and reactivates a habit', function () {
    $user = User::factory()->create();
    $habit = Habit::factory()->for($user)->create(['name' => 'Read']);

    $this->actingAs($user)
        ->patch(route('habits.update', $habit), [
            'name' => 'Read daily',
            'color' => '#8b5cf6',
            'scheduled_weekdays' => [1, 2, 3, 4, 5],
        ])
        ->assertRedirect();

    $habit->refresh();

    expect($habit->name)->toBe('Read daily')
        ->and($habit->color)->toBe('#8b5cf6')
        ->and($habit->scheduled_weekdays)->toBe([1, 2, 3, 4, 5]);

    $this->actingAs($user)
        ->patch(route('habits.update', $habit), ['is_active' => false])
        ->assertRedirect();

    expect($habit->refresh()->is_active)->toBeFalse();

    $this->actingAs($user)
        ->patch(route('habits.update', $habit), ['is_active' => true])
        ->assertRedirect();

    expect($habit->refresh()->is_active)->toBeTrue();
});

test('deletes a habit and its completions', function () {
    $user = User::factory()->create();
    $habit = Habit::factory()->for($user)->create();
    $completion = HabitCompletion::factory()->forHabit($habit, '2026-12-16')->create();

    $this->actingAs($user)
        ->delete(route('habits.destroy', $habit))
        ->assertRedirect();

    expect(Habit::find($habit->id))->toBeNull()
        ->and(HabitCompletion::find($completion->id))->toBeNull();
});

test('forbids modifying or deleting another users habit', function () {
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $habit = Habit::factory()->for($owner)->create(['name' => 'Owner habit']);

    $this->actingAs($intruder)
        ->patch(route('habits.update', $habit), ['name' => 'Hacked'])
        ->assertForbidden();

    $this->actingAs($intruder)
        ->delete(route('habits.destroy', $habit))
        ->assertForbidden();

    $this->actingAs($intruder)
        ->post(route('habits.completions.store', $habit), ['date' => '2026-12-16'])
        ->assertForbidden();

    $this->actingAs($intruder)
        ->delete(route('habits.completions.destroy', ['habit' => $habit, 'date' => '2026-12-16']))
        ->assertForbidden();

    expect($habit->refresh()->name)->toBe('Owner habit');
});

test('renders the habits page with user habits and heatmap data', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC'));

    $user = User::factory()->create();
    $habit = Habit::factory()->for($user)->scheduledOn([1, 2, 3, 4, 5, 6, 0])->create([
        'name' => 'Walk',
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);

    $this->actingAs($user)
        ->get(route('habits', ['year' => 2026, 'date' => '2026-12-16']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('habits/index')
            ->has('habits', 1)
            ->where('habits.0.id', $habit->id)
            ->where('habits.0.name', 'Walk')
            ->where('habits.0.isScheduledOnDate', true)
            ->where('habits.0.isCompletedOnDate', false)
            ->where('heatmap.year', 2026)
            ->where('selectedDate', '2026-12-16')
            ->where('today', '2026-12-16')
            ->where('filters.year', 2026)
            ->has('heatmap.weeks')
            ->has('heatmap.summary')
        );
});

test('marks a habit complete for a date and prevents duplicate completions', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC'));
    $user = User::factory()->create();
    $habit = Habit::factory()->for($user)->scheduledOn([3])->create([
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);

    $this->actingAs($user)
        ->post(route('habits.completions.store', $habit), ['date' => '2026-12-16'])
        ->assertRedirect();

    $this->actingAs($user)
        ->post(route('habits.completions.store', $habit), ['date' => '2026-12-16'])
        ->assertRedirect();

    expect(HabitCompletion::count())->toBe(1)
        ->and(HabitCompletion::firstOrFail()->user_id)->toBe($user->id)
        ->and(HabitCompletion::firstOrFail()->date)->toBe('2026-12-16');
});

test('undoes a habit completion', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC'));
    $user = User::factory()->create();
    $habit = Habit::factory()->for($user)->scheduledOn([3])->create([
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);
    HabitCompletion::factory()->forHabit($habit, '2026-12-16')->create();

    $this->actingAs($user)
        ->delete(route('habits.completions.destroy', ['habit' => $habit, 'date' => '2026-12-16']))
        ->assertRedirect();

    expect(HabitCompletion::count())->toBe(0);
});

test('rejects completions for unscheduled, future, archived, or pre-creation dates', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC')); // Wednesday
    $user = User::factory()->create();
    $habit = Habit::factory()->for($user)->scheduledOn([1])->create([
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);

    $this->actingAs($user)
        ->post(route('habits.completions.store', $habit), ['date' => '2026-12-16'])
        ->assertSessionHasErrors('date');

    $mondayHabit = Habit::factory()->for($user)->scheduledOn([3])->create([
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);

    $this->actingAs($user)
        ->post(route('habits.completions.store', $mondayHabit), ['date' => '2026-12-17'])
        ->assertSessionHasErrors('date');

    $this->actingAs($user)
        ->post(route('habits.completions.store', $mondayHabit), ['date' => '2026-11-30'])
        ->assertSessionHasErrors('date');

    $archived = Habit::factory()->for($user)->scheduledOn([3])->inactive()->create([
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);

    $this->actingAs($user)
        ->post(route('habits.completions.store', $archived), ['date' => '2026-12-16'])
        ->assertSessionHasErrors('date');

    expect(HabitCompletion::count())->toBe(0);
});

test('uses the users timezone for default completion dates', function () {
    // 23:30 UTC on Dec 16 is already Dec 17 in Auckland.
    $this->travelTo(CarbonImmutable::parse('2026-12-16 23:30:00', 'UTC'));
    $user = User::factory()->withTimezone('Pacific/Auckland')->create();
    $localToday = CarbonImmutable::now($user->timezone())->toDateString();

    $habit = Habit::factory()->for($user)
        ->scheduledOn([CarbonImmutable::parse($localToday)->dayOfWeek])
        ->create();

    $this->actingAs($user)
        ->post(route('habits.completions.store', $habit))
        ->assertRedirect();

    expect($localToday)->toBe('2026-12-17')
        ->and(HabitCompletion::firstOrFail()->date)->toBe('2026-12-17');
});

test('treats a habit as scheduled only on its chosen weekdays', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC')); // Wednesday
    $user = User::factory()->create();
    $habit = Habit::factory()->for($user)->scheduledOn([1, 3, 5])->create([
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);

    $service = app(HabitService::class);
    $timezone = $user->timezone();

    expect($service->isScheduledOnDate($habit, CarbonImmutable::parse('2026-12-14', $timezone), $timezone))->toBeTrue()
        ->and($service->isScheduledOnDate($habit, CarbonImmutable::parse('2026-12-15', $timezone), $timezone))->toBeFalse()
        ->and($service->isScheduledOnDate($habit, CarbonImmutable::parse('2026-12-16', $timezone), $timezone))->toBeTrue()
        ->and($service->isScheduledOnDate($habit, CarbonImmutable::parse('2026-11-30', $timezone), $timezone))->toBeFalse();
});

test('calculates heatmap intensity levels from scheduled habit percentages', function () {
    $this->travelTo(CarbonImmutable::parse('2026-01-10 12:00:00', 'UTC'));
    $user = User::factory()->create();
    $habits = collect(range(1, 5))->map(fn (int $index) => Habit::factory()->for($user)->create([
        'name' => 'Habit '.$index,
        'scheduled_weekdays' => [0, 1, 2, 3, 4, 5, 6],
        'created_at' => CarbonImmutable::parse('2025-12-31 09:00:00', 'UTC'),
    ]));

    $dates = [
        '2026-01-01' => 0,
        '2026-01-02' => 1,
        '2026-01-03' => 2,
        '2026-01-04' => 3,
        '2026-01-05' => 4,
        '2026-01-06' => 5,
    ];

    foreach ($dates as $date => $completedCount) {
        foreach ($habits->take($completedCount) as $habit) {
            HabitCompletion::factory()->forHabit($habit, $date)->create();
        }
    }

    $heatmap = app(HabitService::class)->heatmapForYear($user, 2026);
    $days = collect($heatmap['weeks'])
        ->flatMap(fn (array $week): array => $week['days'])
        ->filter()
        ->keyBy('key');

    expect($days['2026-01-01']['level'])->toBe(0)
        ->and($days['2026-01-02']['level'])->toBe(1) // 20%
        ->and($days['2026-01-03']['level'])->toBe(2) // 40%
        ->and($days['2026-01-04']['level'])->toBe(3) // 60%
        ->and($days['2026-01-05']['level'])->toBe(4) // 80%
        ->and($days['2026-01-06']['level'])->toBe(5) // 100%
        ->and($days['2026-01-06']['scheduled'])->toBe(5)
        ->and($days['2026-01-06']['completed'])->toBe(5);
});

test('handles days with no scheduled habits without dividing by zero', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC'));
    $user = User::factory()->create();

    $heatmap = app(HabitService::class)->heatmapForYear($user, 2026);

    expect($heatmap['summary'])->toBe([
        'totalCompletions' => 0,
        'completionRate' => 0,
        'currentStreak' => 0,
        'bestStreak' => 0,
    ]);
});

test('calculates streaks using scheduled weekdays and best streak', function () {
    // Friday Dec 18, 2026.
    $this->travelTo(CarbonImmutable::parse('2026-12-18 12:00:00', 'UTC'));
    $user = User::factory()->create();
    $habit = Habit::factory()->for($user)->scheduledOn([1, 3, 5])->create([
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);

    // Completed Mon Dec 14, Wed Dec 16, Fri Dec 18.
    foreach (['2026-12-14', '2026-12-16', '2026-12-18'] as $date) {
        HabitCompletion::factory()->forHabit($habit, $date)->create();
    }

    $heatmap = app(HabitService::class)->heatmapForYear($user, 2026);

    expect($heatmap['summary']['currentStreak'])->toBe(3)
        ->and($heatmap['summary']['bestStreak'])->toBe(3)
        ->and($heatmap['summary']['totalCompletions'])->toBe(3);
});

test('keeps current streak alive when today is scheduled but not yet completed', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-18 12:00:00', 'UTC'));
    $user = User::factory()->create();
    $habit = Habit::factory()->for($user)->scheduledOn([1, 3, 5])->create([
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);

    HabitCompletion::factory()->forHabit($habit, '2026-12-14')->create();
    HabitCompletion::factory()->forHabit($habit, '2026-12-16')->create();

    $heatmap = app(HabitService::class)->heatmapForYear($user, 2026);

    expect($heatmap['summary']['currentStreak'])->toBe(2);
});

test('excludes archived habits from the heatmap and summary', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC'));
    $user = User::factory()->create();
    $archived = Habit::factory()->for($user)->inactive()->create([
        'created_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'UTC'),
    ]);
    HabitCompletion::factory()->forHabit($archived, '2026-12-16')->create();

    $heatmap = app(HabitService::class)->heatmapForYear($user, 2026);

    expect($heatmap['summary']['totalCompletions'])->toBe(0)
        ->and($heatmap['summary']['currentStreak'])->toBe(0)
        ->and($heatmap['summary']['bestStreak'])->toBe(0);
});

test('supports viewing previous years and returns historical completion records', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-16 12:00:00', 'UTC'));
    $user = User::factory()->create();
    $habit = Habit::factory()->for($user)->create([
        'created_at' => CarbonImmutable::parse('2025-06-01 09:00:00', 'UTC'),
    ]);
    HabitCompletion::factory()->forHabit($habit, '2025-06-02')->create();
    HabitCompletion::factory()->forHabit($habit, '2026-12-16')->create();

    $response = $this->actingAs($user)
        ->get(route('habits', ['year' => 2025, 'date' => '2026-12-16']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('heatmap.year', 2025)
            ->where('habits.0.completionsCount', 2)
            ->where('habits.0.recentCompletions.0', '2026-12-16')
            ->where('habits.0.recentCompletions.1', '2025-06-02')
        );

    expect($response->viewData('page')['props']['availableYears'])->toContain(2025, 2026);
});
