<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreHabitCompletionRequest;
use App\Models\Habit;
use App\Models\HabitCompletion;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Validator;

class HabitCompletionController extends Controller
{
    /**
     * Mark a habit as completed for a date.
     */
    public function store(StoreHabitCompletionRequest $request, Habit $habit): RedirectResponse
    {
        $user = $this->authenticatedUser($request);
        $date = (string) $request->validated('date');

        HabitCompletion::query()->firstOrCreate(
            [
                'habit_id' => $habit->id,
                'date' => $date,
            ],
            [
                'user_id' => $user->id,
            ],
        );

        return redirect()->back();
    }

    /**
     * Remove a habit completion for a date.
     */
    public function destroy(Request $request, Habit $habit, string $date): RedirectResponse
    {
        Gate::authorize('update', $habit);

        Validator::make(
            ['date' => $date],
            ['date' => ['required', 'date_format:Y-m-d']],
        )->validate();

        $user = $this->authenticatedUser($request);

        HabitCompletion::query()
            ->where('habit_id', $habit->id)
            ->where('user_id', $user->id)
            ->whereDate('date', $date)
            ->delete();

        return redirect()->back();
    }
}
