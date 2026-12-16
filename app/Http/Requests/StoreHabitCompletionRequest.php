<?php

namespace App\Http\Requests;

use App\Models\Habit;
use App\Models\User;
use App\Services\HabitService;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

class StoreHabitCompletionRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $habit = $this->route('habit');

        return $habit instanceof Habit && ($this->user()?->can('update', $habit) ?? false);
    }

    /**
     * Normalize the date to the user's local today when omitted.
     */
    protected function prepareForValidation(): void
    {
        $date = $this->input('date');

        if (! is_string($date) || trim($date) === '') {
            $user = $this->user();
            $timezone = $user instanceof User ? $user->timezone() : (string) config('app.timezone', 'UTC');

            $this->merge([
                'date' => CarbonImmutable::now($timezone)->toDateString(),
            ]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'date' => ['required', 'date_format:Y-m-d'],
        ];
    }

    /**
     * Perform business validation against the habit's schedule and status.
     *
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $user = $this->user();
                $habit = $this->route('habit');

                if (! $user instanceof User || ! $habit instanceof Habit) {
                    return;
                }

                $timezone = $user->timezone();
                $today = CarbonImmutable::now($timezone)->toDateString();
                $date = (string) $this->input('date');
                $dateValue = CarbonImmutable::parse($date, $timezone)->startOfDay();

                if (! $habit->is_active) {
                    $validator->errors()->add('date', 'Archived habits cannot be completed.');

                    return;
                }

                if ($date > $today) {
                    $validator->errors()->add('date', 'Habits cannot be completed for a future date.');

                    return;
                }

                $createdDate = $habit->created_at?->copy()->setTimezone($timezone)->toDateString();

                if ($createdDate !== null && $date < $createdDate) {
                    $validator->errors()->add('date', 'Habits cannot be completed before they were created.');

                    return;
                }

                if (! app(HabitService::class)->isScheduledOnDate($habit, $dateValue, $timezone)) {
                    $validator->errors()->add('date', 'This habit is not scheduled for the selected day.');
                }
            },
        ];
    }
}
