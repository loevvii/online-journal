<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreNoteCategoryRequest;
use App\Models\NoteCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class NoteCategoryController extends Controller
{
    /**
     * Store a new note category.
     */
    public function store(StoreNoteCategoryRequest $request): RedirectResponse
    {
        $user = $this->authenticatedUser($request);
        $validated = $request->validated();

        $user->noteCategories()->create([
            'name' => trim((string) $validated['name']),
        ]);

        return redirect()->back()->with('success', 'Category created.');
    }

    /**
     * Delete a note category.
     */
    public function destroy(Request $request, NoteCategory $noteCategory): RedirectResponse
    {
        Gate::authorize('delete', $noteCategory);

        $noteCategory->delete();

        return redirect()->back()->with('success', 'Category deleted.');
    }
}
