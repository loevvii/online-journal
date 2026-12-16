<?php

namespace App\Http\Resources;

use App\Models\Note;
use App\Models\NoteCategory;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/**
 * @mixin Note
 */
class NoteResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $note = $this->resource;

        $plainText = html_entity_decode(
            strip_tags($note->content),
            ENT_QUOTES | ENT_HTML5,
            'UTF-8',
        );
        $preview = Str::limit(
            trim(preg_replace('/\s+/u', ' ', $plainText) ?? ''),
            180,
        );

        $category = null;

        if ($note->relationLoaded('category') && $note->category instanceof NoteCategory) {
            $category = (new NoteCategoryResource($note->category))->resolve($request);
        }

        return [
            'id' => $note->id,
            'title' => $note->title,
            'content' => $note->content,
            'preview' => $preview,
            'isPinned' => $note->is_pinned,
            'category' => $category,
            'createdAt' => $note->created_at?->toISOString(),
            'updatedAt' => $note->updated_at?->toISOString(),
        ];
    }
}
