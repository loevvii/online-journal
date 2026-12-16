<?php

namespace Database\Factories;

use App\Models\Note;
use App\Models\NoteCategory;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Note>
 */
class NoteFactory extends Factory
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
            'category_id' => null,
            'title' => fake()->sentence(4),
            'content' => '<p>'.fake()->paragraph().'</p>',
            'is_pinned' => false,
        ];
    }

    /**
     * Assign the note to a category.
     */
    public function inCategory(NoteCategory $category): static
    {
        return $this->state(fn (): array => [
            'user_id' => $category->user_id,
            'category_id' => $category->id,
        ]);
    }

    /**
     * Mark the note as pinned.
     */
    public function pinned(): static
    {
        return $this->state(fn (): array => [
            'is_pinned' => true,
        ]);
    }
}
