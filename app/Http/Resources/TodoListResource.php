<?php

namespace App\Http\Resources;

use App\Models\TodoList;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin TodoList
 */
class TodoListResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $list = $this->resource;
        $attributes = $list->getAttributes();

        $data = [
            'id' => $list->id,
            'name' => $list->name,
            'description' => $list->description,
            'tasksCount' => isset($attributes['tasks_count']) ? (int) $attributes['tasks_count'] : 0,
            'pendingCount' => isset($attributes['pending_tasks_count']) ? (int) $attributes['pending_tasks_count'] : 0,
            'createdAt' => $list->created_at?->toISOString(),
            'updatedAt' => $list->updated_at?->toISOString(),
        ];

        if ($list->relationLoaded('tasks')) {
            $data['tasks'] = TodoTaskResource::collection($list->tasks)->resolve($request);
        }

        return $data;
    }
}
