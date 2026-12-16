<?php

use App\Models\Note;
use App\Models\NoteCategory;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('redirects guests from notes pages to login', function () {
    $this->get(route('notes'))->assertRedirect(route('login'));
});

test('renders the notes index with the user notes and categories', function () {
    $user = User::factory()->create();
    $category = NoteCategory::factory()->for($user)->create(['name' => 'Ideas']);
    $note = Note::factory()->for($user)->inCategory($category)->create(['title' => 'My first note']);

    $this->actingAs($user)
        ->get(route('notes'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('notes/index')
            ->has('notes', 1)
            ->where('notes.0.id', $note->id)
            ->where('notes.0.title', 'My first note')
            ->where('notes.0.category.name', 'Ideas')
            ->has('categories', 1)
            ->where('filters.sort', 'created_desc')
        );
});

test('creates a note and redirects back with creation feedback', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->from(route('dashboard'))
        ->post(route('notes.store'), [
            'title' => 'Quick thought',
            'content' => 'Remember to water the plants.',
        ]);

    $response->assertRedirect(route('dashboard'));
    $response->assertSessionHas('success', 'Note created.');
    $response->assertSessionHas('created_note');

    $note = Note::first();

    expect($note)->not->toBeNull()
        ->and($note->user_id)->toBe($user->id)
        ->and($note->title)->toBe('Quick thought')
        ->and($note->content)->toContain('<p>Remember to water the plants.</p>');
});

test('creates a note and opens the editor when requested', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('notes.store'), [
        'title' => 'New note',
        'content' => '',
        'open_editor' => true,
    ]);

    $note = Note::firstOrFail();

    $response->assertRedirect(route('notes.show', $note));
    expect($note->title)->toBe('New note');
});

test('validates note creation', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('notes.store'), ['title' => ''])
        ->assertSessionHasErrors('title');

    expect(Note::count())->toBe(0);
});

test('rejects assigning a category owned by another user', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $otherCategory = NoteCategory::factory()->for($otherUser)->create();

    $this->actingAs($user)
        ->post(route('notes.store'), [
            'title' => 'Note',
            'category_id' => $otherCategory->id,
        ])
        ->assertSessionHasErrors('category_id');

    expect(Note::count())->toBe(0);
});

test('sanitizes rich text content on create', function () {
    $user = User::factory()->create();
    $dirty = '<h2>Heading</h2><p>Hello <strong>world</strong></p><script>alert("xss")</script><p onclick="evil()"><a href="javascript:alert(1)">bad</a><a href="https://example.com" onclick="evil()">good</a></p><iframe src="https://evil.test"></iframe>';

    $this->actingAs($user)->post(route('notes.store'), [
        'title' => 'Safe note',
        'content' => $dirty,
    ]);

    $content = Note::firstOrFail()->content;

    expect($content)
        ->toContain('<h2>Heading</h2>')
        ->toContain('<strong>world</strong>')
        ->toContain('href="https://example.com"')
        ->toContain('rel="noopener noreferrer"')
        ->not->toContain('<script')
        ->not->toContain('alert("xss")')
        ->not->toContain('onclick')
        ->not->toContain('javascript:')
        ->not->toContain('<iframe');
});

test('shows a single note in the editor for its owner', function () {
    $user = User::factory()->create();
    $category = NoteCategory::factory()->for($user)->create(['name' => 'Work']);
    $note = Note::factory()->for($user)->inCategory($category)->create([
        'title' => 'Editor note',
        'content' => '<p>Editable</p>',
    ]);

    $this->actingAs($user)
        ->get(route('notes.show', $note))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('notes/show')
            ->where('note.id', $note->id)
            ->where('note.title', 'Editor note')
            ->where('note.content', '<p>Editable</p>')
            ->where('note.category.name', 'Work')
            ->has('categories', 1)
        );
});

test('forbids viewing another users note', function () {
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $note = Note::factory()->for($owner)->create();

    $this->actingAs($intruder)
        ->get(route('notes.show', $note))
        ->assertForbidden();
});

test('updates a note including pin state and content', function () {
    $user = User::factory()->create();
    $category = NoteCategory::factory()->for($user)->create();
    $note = Note::factory()->for($user)->create(['title' => 'Old', 'content' => '']);
    $oldUpdatedAt = $note->updated_at;

    $this->travel(5)->minutes();

    $this->actingAs($user)
        ->patch(route('notes.update', $note), [
            'title' => 'Updated title',
            'content' => '<p><strong>New</strong> body</p><script>bad()</script>',
            'category_id' => $category->id,
            'is_pinned' => true,
        ])
        ->assertRedirect();

    $note->refresh();

    expect($note->title)->toBe('Updated title')
        ->and($note->is_pinned)->toBeTrue()
        ->and($note->category_id)->toBe($category->id)
        ->and($note->content)->toContain('<strong>New</strong>')
        ->and($note->content)->not->toContain('<script')
        ->and($note->updated_at->gt($oldUpdatedAt))->toBeTrue();
});

test('pins and unpins a note with partial updates', function () {
    $user = User::factory()->create();
    $note = Note::factory()->for($user)->create(['is_pinned' => false]);

    $this->actingAs($user)
        ->patch(route('notes.update', $note), ['is_pinned' => true])
        ->assertRedirect();
    expect($note->refresh()->is_pinned)->toBeTrue();

    $this->actingAs($user)
        ->patch(route('notes.update', $note), ['is_pinned' => false])
        ->assertRedirect();
    expect($note->refresh()->is_pinned)->toBeFalse();
});

test('forbids updating another users note', function () {
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $note = Note::factory()->for($owner)->create(['title' => 'Original']);

    $this->actingAs($intruder)
        ->patch(route('notes.update', $note), ['title' => 'Hacked'])
        ->assertForbidden();

    expect($note->refresh()->title)->toBe('Original');
});

test('deletes a users own note and forbids deleting another users note', function () {
    $user = User::factory()->create();
    $note = Note::factory()->for($user)->create();

    $this->actingAs($user)
        ->delete(route('notes.destroy', $note))
        ->assertRedirect(route('notes'));

    expect(Note::find($note->id))->toBeNull();

    $otherNote = Note::factory()->for(User::factory()->create())->create();

    $this->actingAs($user)
        ->delete(route('notes.destroy', $otherNote))
        ->assertForbidden();

    expect(Note::find($otherNote->id))->not->toBeNull();
});

test('searches notes by title and content and filters by category', function () {
    $user = User::factory()->create();
    $category = NoteCategory::factory()->for($user)->create(['name' => 'Work']);
    $matching = Note::factory()->for($user)->create([
        'title' => 'Project plan',
        'content' => '<p>Quarterly goals</p>',
    ]);
    Note::factory()->for($user)->create([
        'title' => 'Groceries',
        'content' => '<p>Milk and bread</p>',
    ]);
    $categorized = Note::factory()->for($user)->inCategory($category)->create([
        'title' => 'Meeting notes',
        'content' => '<p>Discussed roadmap</p>',
    ]);
    Note::factory()->for(User::factory()->create())->create(['title' => 'Project plan secret']);

    $this->actingAs($user)
        ->get(route('notes', ['search' => 'project']))
        ->assertInertia(fn (Assert $page) => $page
            ->has('notes', 1)
            ->where('notes.0.id', $matching->id)
            ->where('filters.search', 'project')
        );

    $this->actingAs($user)
        ->get(route('notes', ['search' => 'roadmap']))
        ->assertInertia(fn (Assert $page) => $page
            ->has('notes', 1)
            ->where('notes.0.id', $categorized->id)
        );

    $this->actingAs($user)
        ->get(route('notes', ['category' => $category->id]))
        ->assertInertia(fn (Assert $page) => $page
            ->has('notes', 1)
            ->where('notes.0.id', $categorized->id)
            ->where('filters.category', $category->id)
        );
});

test('sorts notes by creation and modification date with pinned notes first', function () {
    $user = User::factory()->create();
    $older = Note::factory()->for($user)->create(['title' => 'Older created', 'is_pinned' => false]);
    $newer = Note::factory()->for($user)->create(['title' => 'Newer created', 'is_pinned' => false]);
    $pinned = Note::factory()->for($user)->pinned()->create(['title' => 'Pinned note']);

    $older->forceFill([
        'created_at' => now()->subDays(3),
        'updated_at' => now()->subHour(),
    ])->saveQuietly();
    $newer->forceFill([
        'created_at' => now()->subDay(),
        'updated_at' => now()->subDays(2),
    ])->saveQuietly();
    $pinned->forceFill([
        'created_at' => now()->subDays(5),
        'updated_at' => now()->subDays(4),
    ])->saveQuietly();

    $this->actingAs($user)
        ->get(route('notes', ['sort' => 'created_desc']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('notes.0.id', $pinned->id)
            ->where('notes.1.id', $newer->id)
            ->where('notes.2.id', $older->id)
        );

    $this->actingAs($user)
        ->get(route('notes', ['sort' => 'updated_desc']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('notes.0.id', $pinned->id)
            ->where('notes.1.id', $older->id)
            ->where('notes.2.id', $newer->id)
        );

    $this->actingAs($user)
        ->get(route('notes', ['sort' => 'created_asc']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('notes.0.id', $pinned->id)
            ->where('notes.1.id', $older->id)
            ->where('notes.2.id', $newer->id)
        );
});

test('creates, scopes, and deletes note categories', function () {
    $user = User::factory()->create();
    $note = Note::factory()->for($user)->create();

    $this->actingAs($user)
        ->post(route('note-categories.store'), ['name' => 'Personal'])
        ->assertRedirect();

    $category = NoteCategory::where('name', 'Personal')->firstOrFail();
    expect($category->user_id)->toBe($user->id);

    $this->actingAs($user)
        ->post(route('note-categories.store'), ['name' => 'Personal'])
        ->assertSessionHasErrors('name');

    $note->update(['category_id' => $category->id]);

    $this->actingAs($user)
        ->delete(route('note-categories.destroy', $category))
        ->assertRedirect();

    expect(NoteCategory::find($category->id))->toBeNull()
        ->and($note->refresh()->category_id)->toBeNull();
});

test('forbids deleting another users note category', function () {
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $category = NoteCategory::factory()->for($owner)->create();

    $this->actingAs($intruder)
        ->delete(route('note-categories.destroy', $category))
        ->assertForbidden();

    expect(NoteCategory::find($category->id))->not->toBeNull();
});
