<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ValidatesDrawingPayload;
use App\Models\Drawing;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

class UpdateDrawingRequest extends FormRequest
{
    use ValidatesDrawingPayload;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $drawing = $this->route('drawing');

        return $drawing instanceof Drawing && ($this->user()?->can('update', $drawing) ?? false);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'strokes' => ['sometimes', 'array'],
        ];
    }

    /**
     * Validate the total number of points in the drawing payload.
     *
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $this->validateDrawingStrokes($validator);
            },
        ];
    }
}
