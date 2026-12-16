<?php

namespace App\Http\Requests;

use App\Models\Habit;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateHabitRequest extends FormRequest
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
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'color' => ['sometimes', 'required', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'scheduled_weekdays' => ['sometimes', 'required', 'array', 'min:1', 'max:7'],
            'scheduled_weekdays.*' => ['required', 'integer', 'between:0,6', 'distinct'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
