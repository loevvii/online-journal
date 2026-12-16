<?php

namespace Database\Factories;

use App\Enums\TaskPriority;
use App\Models\TodoList;
use App\Models\TodoTask;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TodoTask>
 */
class TodoTaskFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'todo_list_id' => TodoList::factory(),
            'user_id' => User::factory(),
            'title' => fake()->sentence(4),
            'description' => fake()->optional()->sentence(),
            'priority' => TaskPriority::Medium,
            'due_date' => null,
            'is_completed' => false,
            'completed_at' => null,
        ];
    }

    /**
     * Assign the task to a list and its owner.
     */
    public function forList(TodoList $todoList): static
    {
        return $this->state(fn (): array => [
            'todo_list_id' => $todoList->id,
            'user_id' => $todoList->user_id,
        ]);
    }

    /**
     * Mark the task as completed.
     */
    public function completed(): static
    {
        return $this->state(fn (): array => [
            'is_completed' => true,
            'completed_at' => now(),
        ]);
    }
}
