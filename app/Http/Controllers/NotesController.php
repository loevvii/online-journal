<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreNoteRequest;
use App\Http\Requests\UpdateNoteRequest;
use App\Http\Resources\NoteCategoryResource;
use App\Http\Resources\NoteResource;
use App\Models\Note;
use App\Services\RichTextSanitizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class NotesController extends Controller
{
    /**
     * Display a filtered, sorted list of the user's notes.
     */
    public function index(Request $request): Response
    {
        $user = $this->authenticatedUser($request);
        $search = mb_substr(trim($request->string('search')->toString()), 0, 100);

        $sortOptions = [
            'created_desc' => ['created_at', 'desc'],
            'created_asc' => ['created_at', 'asc'],
            'updated_desc' => ['updated_at', 'desc'],
            'updated_asc' => ['updated_at', 'asc'],
        ];

        $sort = $request->string('sort')->toString();

        if (! array_key_exists($sort, $sortOptions)) {
            $sort = 'created_desc';
        }

        [$sortColumn, $sortDirection] = $sortOptions[$sort];
        $categoryId = $request->integer('category');

        if ($categoryId <= 0 || ! $user->noteCategories()->whereKey($categoryId)->exists()) {
            $categoryId = null;
        }

        $query = $user->notes()->with('category');

        if ($search !== '') {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($query) use ($term): void {
                $query->whereRaw('LOWER(title) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(content) LIKE ?', [$term]);
            });
        }

        if ($categoryId !== null) {
            $query->where('category_id', $categoryId);
        }

        $notes = $query
            ->orderByDesc('is_pinned')
            ->orderBy($sortColumn, $sortDirection)
            ->orderByDesc('id')
            ->get();

        $categories = $user->noteCategories()->orderBy('name')->get();

        return Inertia::render('notes/index', [
            'notes' => NoteResource::collection($notes)->resolve($request),
            'categories' => NoteCategoryResource::collection($categories)->resolve($request),
            'filters' => [
                'search' => $search,
                'category' => $categoryId,
                'sort' => $sort,
            ],
        ]);
    }

    /**
     * Store a new note.
     */
    public function store(StoreNoteRequest $request, RichTextSanitizer $sanitizer): RedirectResponse
    {
        $user = $this->authenticatedUser($request);
        $validated = $request->validated();

        /** @var Note $note */
        $note = $user->notes()->create([
            'title' => trim((string) $validated['title']),
            'content' => $sanitizer->sanitize($validated['content'] ?? ''),
            'category_id' => $validated['category_id'] ?? null,
            'is_pinned' => (bool) ($validated['is_pinned'] ?? false),
        ]);

        if ($request->boolean('open_editor')) {
            return redirect()->route('notes.show', $note);
        }

        return redirect()->back()
            ->with('success', 'Note created.')
            ->with('created_note', ['id' => $note->id, 'title' => $note->title]);
    }

    /**
     * Display a note in the editor.
     */
    public function show(Request $request, Note $note): Response
    {
        Gate::authorize('view', $note);

        $user = $this->authenticatedUser($request);
        $note->load('category');

        return Inertia::render('notes/show', [
            'note' => (new NoteResource($note))->resolve($request),
            'categories' => NoteCategoryResource::collection(
                $user->noteCategories()->orderBy('name')->get(),
            )->resolve($request),
        ]);
    }

    /**
     * Update a note.
     */
    public function update(UpdateNoteRequest $request, Note $note, RichTextSanitizer $sanitizer): RedirectResponse
    {
        $validated = $request->validated();
        $updates = [];

        if (array_key_exists('title', $validated)) {
            $updates['title'] = trim((string) $validated['title']);
        }

        if (array_key_exists('content', $validated)) {
            $updates['content'] = $sanitizer->sanitize($validated['content'] ?? '');
        }

        if (array_key_exists('category_id', $validated)) {
            $updates['category_id'] = $validated['category_id'];
        }

        if (array_key_exists('is_pinned', $validated)) {
            $updates['is_pinned'] = (bool) $validated['is_pinned'];
        }

        if ($updates !== []) {
            $note->update($updates);
        }

        return redirect()->back();
    }

    /**
     * Delete a note.
     */
    public function destroy(Note $note): RedirectResponse
    {
        Gate::authorize('delete', $note);

        $note->delete();

        return redirect()->route('notes')->with('success', 'Note deleted.');
    }
}
