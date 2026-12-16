<?php

namespace App\Http\Requests\Concerns;

use Illuminate\Contracts\Validation\Validator;

trait ValidatesDrawingPayload
{
    /**
     * Validate stroke structure and payload limits without expanding massive wildcard rules.
     */
    protected function validateDrawingStrokes(Validator $validator): void
    {
        if ($validator->errors()->has('strokes')) {
            return;
        }

        if (! $this->exists('strokes')) {
            return;
        }

        $strokes = $this->input('strokes');

        if (! is_array($strokes)) {
            $validator->errors()->add('strokes', 'The strokes field must be an array.');

            return;
        }

        if (count($strokes) > 500) {
            $validator->errors()->add('strokes', 'The drawing may not contain more than 500 strokes.');

            return;
        }

        $totalPoints = 0;

        foreach ($strokes as $strokeIndex => $stroke) {
            if (! is_array($stroke)) {
                $validator->errors()->add("strokes.{$strokeIndex}", 'Each stroke must be an object.');

                continue;
            }

            $tool = $stroke['tool'] ?? null;

            if (! is_string($tool) || ! in_array($tool, ['pen', 'eraser'], true)) {
                $validator->errors()->add("strokes.{$strokeIndex}.tool", 'The tool must be pen or eraser.');
            }

            $color = $stroke['color'] ?? null;

            if (! is_string($color) || ! preg_match('/^#[0-9A-Fa-f]{6}$/', $color)) {
                $validator->errors()->add("strokes.{$strokeIndex}.color", 'The color must be a valid hex color.');
            }

            $size = $stroke['size'] ?? null;

            if (! is_numeric($size) || $size < 1 || $size > 200) {
                $validator->errors()->add("strokes.{$strokeIndex}.size", 'The size must be between 1 and 200.');
            }

            $points = $stroke['points'] ?? null;

            if (! is_array($points) || count($points) < 1) {
                $validator->errors()->add("strokes.{$strokeIndex}.points", 'Each stroke must contain at least one point.');

                continue;
            }

            if (count($points) > 2000) {
                $validator->errors()->add("strokes.{$strokeIndex}.points", 'Each stroke may not contain more than 2000 points.');

                continue;
            }

            $totalPoints += count($points);

            if ($totalPoints > 20000) {
                $validator->errors()->add('strokes', 'The drawing contains too many stroke points.');

                return;
            }

            foreach ($points as $pointIndex => $point) {
                if (! is_array($point) || count($point) !== 2) {
                    $validator->errors()->add("strokes.{$strokeIndex}.points.{$pointIndex}", 'Each point must contain x and y coordinates.');

                    continue;
                }

                $x = $point[0] ?? null;
                $y = $point[1] ?? null;

                if (! is_numeric($x) || $x < 0 || $x > 1000) {
                    $validator->errors()->add("strokes.{$strokeIndex}.points.{$pointIndex}.0", 'The x coordinate must be between 0 and 1000.');
                }

                if (! is_numeric($y) || $y < 0 || $y > 750) {
                    $validator->errors()->add("strokes.{$strokeIndex}.points.{$pointIndex}.1", 'The y coordinate must be between 0 and 750.');
                }
            }
        }
    }
}
