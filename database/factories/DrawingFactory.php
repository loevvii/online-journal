<?php

namespace Database\Factories;

use App\Models\Drawing;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Drawing>
 */
class DrawingFactory extends Factory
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
            'title' => fake()->sentence(3),
            'strokes' => [
                [
                    'tool' => 'pen',
                    'color' => '#1c1917',
                    'size' => 4,
                    'points' => [[100, 100], [200, 150], [300, 120]],
                ],
            ],
        ];
    }
}
