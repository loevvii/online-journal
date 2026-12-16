<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreDrawingRequest;
use App\Http\Requests\UpdateDrawingRequest;
use App\Http\Resources\DrawingResource;
use App\Models\Drawing;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class SketchbookController extends Controller
{
    /**
     * Display the sketchbook gallery.
     */
    public function index(Request $request): Response
    {
        $user = $this->authenticatedUser($request);

        $drawings = $user->drawings()
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('sketchbook/index', [
            'drawings' => DrawingResource::collection($drawings)->resolve($request),
        ]);
    }

    /**
     * Display the editor for a new drawing.
     */
    public function create(): Response
    {
        return Inertia::render('sketchbook/create');
    }

    /**
     * Store a new drawing.
     */
    public function store(StoreDrawingRequest $request): RedirectResponse
    {
        $user = $this->authenticatedUser($request);
        $validated = $request->validated();

        /** @var Drawing $drawing */
        $drawing = $user->drawings()->create([
            'title' => trim((string) $validated['title']),
            'strokes' => array_values($validated['strokes']),
        ]);

        return redirect()
            ->route('sketchbook.show', $drawing)
            ->with('success', 'Drawing saved.');
    }

    /**
     * Display an existing drawing in the editor.
     */
    public function show(Request $request, Drawing $drawing): Response
    {
        Gate::authorize('view', $drawing);

        return Inertia::render('sketchbook/show', [
            'drawing' => (new DrawingResource($drawing))->resolve($request),
        ]);
    }

    /**
     * Update an existing drawing.
     */
    public function update(UpdateDrawingRequest $request, Drawing $drawing): RedirectResponse
    {
        $validated = $request->validated();
        $updates = [];

        if (array_key_exists('title', $validated)) {
            $updates['title'] = trim((string) $validated['title']);
        }

        if (array_key_exists('strokes', $validated)) {
            $updates['strokes'] = array_values($validated['strokes']);
        }

        if ($updates !== []) {
            $drawing->update($updates);
        }

        return redirect()->back()->with('success', 'Drawing saved.');
    }

    /**
     * Delete a drawing.
     */
    public function destroy(Drawing $drawing): RedirectResponse
    {
        Gate::authorize('delete', $drawing);

        $drawing->delete();

        return redirect()->route('sketchbook')->with('success', 'Drawing deleted.');
    }
}
