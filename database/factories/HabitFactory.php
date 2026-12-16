<?php

namespace Database\Factories;

use App\Models\Habit;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Habit>
 */
class HabitFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => fake()->unique()->words(2, true),
            'description' => fake()->optional()->sentence(),
            'color' => '#10b981',
            'scheduled_weekdays' => [0, 1, 2, 3, 4, 5, 6],
            'is_active' => true,
        ];
    }

    /**
     * Schedule the habit on the given weekdays.
     *
     * @param  list<int>  $weekdays
     */
    public function scheduledOn(array $weekdays): static
    {
        return $this->state(fn (): array => [
            'scheduled_weekdays' => array_values(array_unique($weekdays)),
        ]);
    }

    /**
     * Mark the habit as archived.
     */
    public function inactive(): static
    {
        return $this->state(fn (): array => [
            'is_active' => false,
        ]);
    }
}
