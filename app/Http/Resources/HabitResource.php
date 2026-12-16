<?php

namespace App\Http\Resources;

use App\Models\Habit;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Habit
 */
class HabitResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $habit = $this->resource;
        $weekdays = is_array($habit->scheduled_weekdays) ? $habit->scheduled_weekdays : [];

        return [
            'id' => $habit->id,
            'name' => $habit->name,
            'description' => $habit->description,
            'color' => $habit->color,
            'scheduledWeekdays' => array_values(array_map('intval', $weekdays)),
            'isActive' => $habit->is_active,
            'createdAt' => $habit->created_at?->toISOString(),
            'updatedAt' => $habit->updated_at?->toISOString(),
        ];
    }
}
