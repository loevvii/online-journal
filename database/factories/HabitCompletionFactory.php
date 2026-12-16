<?php

namespace Database\Factories;

use App\Models\Habit;
use App\Models\HabitCompletion;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<HabitCompletion>
 */
class HabitCompletionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'habit_id' => Habit::factory(),
            'user_id' => User::factory(),
            'date' => now()->toDateString(),
        ];
    }

    /**
     * Assign the completion to a habit on a specific date.
     */
    public function forHabit(Habit $habit, string $date): static
    {
        return $this->state(fn (): array => [
            'habit_id' => $habit->id,
            'user_id' => $habit->user_id,
            'date' => $date,
        ]);
    }
}
