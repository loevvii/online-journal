<?php

namespace App\Http\Resources;

use App\Models\TodoTask;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin TodoTask
 */
class TodoTaskResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $task = $this->resource;

        return [
            'id' => $task->id,
            'todoListId' => $task->todo_list_id,
            'title' => $task->title,
            'description' => $task->description,
            'priority' => $task->priority->value,
            'dueDate' => $task->due_date?->toDateString(),
            'isCompleted' => $task->is_completed,
            'completedAt' => $task->completed_at?->toISOString(),
            'createdAt' => $task->created_at?->toISOString(),
            'updatedAt' => $task->updated_at?->toISOString(),
        ];
    }
}
