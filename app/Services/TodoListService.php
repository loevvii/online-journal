<?php

namespace App\Services;

use App\Models\TodoList;
use App\Models\User;

class TodoListService
{
    /**
     * Return the user's first list, creating a default list when none exist.
     */
    public function ensureDefaultList(User $user): TodoList
    {
        $existingList = $user->todoLists()->orderBy('id')->first();

        if ($existingList instanceof TodoList) {
            return $existingList;
        }

        return $user->todoLists()->create([
            'name' => 'Personal',
            'description' => null,
        ]);
    }
}
