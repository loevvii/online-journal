<?php

namespace App\Models;

use App\Enums\TaskPriority;
use Database\Factories\TodoTaskFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $todo_list_id
 * @property int $user_id
 * @property string $title
 * @property string|null $description
 * @property TaskPriority $priority
 * @property Carbon|null $due_date
 * @property bool $is_completed
 * @property Carbon|null $completed_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read TodoList $todoList
 * @property-read User $user
 */
#[Fillable([
    'todo_list_id',
    'user_id',
    'title',
    'description',
    'priority',
    'due_date',
    'is_completed',
    'completed_at',
])]
class TodoTask extends Model
{
    /** @use HasFactory<TodoTaskFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'priority' => TaskPriority::class,
            'due_date' => 'date',
            'is_completed' => 'boolean',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * Get the list that owns the task.
     *
     * @return BelongsTo<TodoList, $this>
     */
    public function todoList(): BelongsTo
    {
        return $this->belongsTo(TodoList::class);
    }

    /**
     * Get the user that owns the task.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
