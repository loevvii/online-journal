<?php

namespace App\Http\Resources;

use App\Models\Drawing;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Drawing
 */
class DrawingResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $drawing = $this->resource;
        $strokes = is_array($drawing->strokes) ? array_values($drawing->strokes) : [];

        return [
            'id' => $drawing->id,
            'title' => $drawing->title,
            'strokes' => $strokes,
            'strokesCount' => count($strokes),
            'createdAt' => $drawing->created_at?->toISOString(),
            'updatedAt' => $drawing->updated_at?->toISOString(),
        ];
    }
}
