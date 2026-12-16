<?php

use App\Models\Drawing;
use App\Models\User;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;

function sampleDrawingStrokes(): array
{
    return [
        [
            'tool' => 'pen',
            'color' => '#1c1917',
            'size' => 6,
            'points' => [[100, 120], [240, 260], [400, 200]],
        ],
        [
            'tool' => 'eraser',
            'color' => '#ef4444',
            'size' => 12,
            'points' => [[250, 240]],
        ],
    ];
}

test('redirects guests from sketchbook routes to login', function (string $routeName, string $method) {
    $this->{$method}(route($routeName))->assertRedirect(route('login'));
})->with([
    ['sketchbook', 'get'],
    ['sketchbook.create', 'get'],
    ['sketchbook.store', 'post'],
]);

test('renders the sketchbook gallery and editor pages for authenticated users', function () {
    $user = User::factory()->create();
    $drawing = Drawing::factory()->for($user)->create(['title' => 'Sketch one']);

    $this->actingAs($user)
        ->get(route('sketchbook'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('sketchbook/index')
            ->where('drawings.0.id', $drawing->id)
            ->where('drawings.0.title', 'Sketch one')
            ->where('drawings.0.strokesCount', 1)
        );

    $this->actingAs($user)
        ->get(route('sketchbook.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('sketchbook/create'));

    $this->actingAs($user)
        ->get(route('sketchbook.show', $drawing))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('sketchbook/show')
            ->where('drawing.id', $drawing->id)
            ->where('drawing.title', 'Sketch one')
            ->where('drawing.strokes', $drawing->strokes)
        );
});

test('gallery only lists the authenticated user drawings ordered by recent update', function () {
    $user = User::factory()->create();
    $older = Drawing::factory()->for($user)->create(['title' => 'Older']);
    $newer = Drawing::factory()->for($user)->create(['title' => 'Newer']);

    $older->forceFill(['updated_at' => Carbon::parse('2026-12-01 10:00:00')])->saveQuietly();
    $newer->forceFill(['updated_at' => Carbon::parse('2026-12-10 10:00:00')])->saveQuietly();

    Drawing::factory()->for(User::factory()->create())->create(['title' => 'Other user drawing']);

    $this->actingAs($user)
        ->get(route('sketchbook'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('drawings', 2)
            ->where('drawings.0.id', $newer->id)
            ->where('drawings.1.id', $older->id)
        );
});

test('authenticated users can create drawings with structured strokes', function () {
    $user = User::factory()->create();
    $strokes = sampleDrawingStrokes();

    $response = $this->actingAs($user)
        ->post(route('sketchbook.store'), [
            'title' => '  Doodle  ',
            'strokes' => $strokes,
        ]);

    $drawing = Drawing::where('user_id', $user->id)->firstOrFail();

    $response->assertRedirect(route('sketchbook.show', $drawing))
        ->assertSessionHas('success', 'Drawing saved.');

    expect($drawing->title)->toBe('Doodle')
        ->and($drawing->user_id)->toBe($user->id)
        ->and($drawing->strokes)->toBe($strokes);
});

test('drawing creation supports an empty canvas', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->post(route('sketchbook.store'), [
            'title' => 'Blank page',
            'strokes' => [],
        ]);

    $drawing = Drawing::where('title', 'Blank page')->firstOrFail();

    $response->assertRedirect(route('sketchbook.show', $drawing));

    $this->actingAs($user)
        ->get(route('sketchbook.show', $drawing))
        ->assertInertia(fn (Assert $page) => $page
            ->where('drawing.title', 'Blank page')
            ->where('drawing.strokes', [])
            ->where('drawing.strokesCount', 0)
        );
});

test('drawing creation validates title and stroke structure', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('sketchbook.store'), [
            'title' => '',
            'strokes' => [
                [
                    'tool' => 'brush',
                    'color' => 'red',
                    'size' => 500,
                    'points' => [[1200, -10], [100]],
                ],
            ],
        ])
        ->assertSessionHasErrors([
            'title',
            'strokes.0.tool',
            'strokes.0.color',
            'strokes.0.size',
            'strokes.0.points.0.0',
            'strokes.0.points.0.1',
            'strokes.0.points.1',
        ]);

    $this->actingAs($user)
        ->post(route('sketchbook.store'), [
            'title' => 'Bad payload',
            'strokes' => 'not-an-array',
        ])
        ->assertSessionHasErrors('strokes');

    expect(Drawing::count())->toBe(0);
});

test('drawing creation rejects oversized stroke payloads', function () {
    $user = User::factory()->create();

    $tooManyStrokes = array_fill(0, 501, [
        'tool' => 'pen',
        'color' => '#1c1917',
        'size' => 4,
        'points' => [[10, 10]],
    ]);

    $this->actingAs($user)
        ->post(route('sketchbook.store'), [
            'title' => 'Too many strokes',
            'strokes' => $tooManyStrokes,
        ])
        ->assertSessionHasErrors('strokes');

    $strokeWithTooManyPoints = [
        'tool' => 'pen',
        'color' => '#1c1917',
        'size' => 4,
        'points' => array_fill(0, 2001, [10, 10]),
    ];

    $this->actingAs($user)
        ->post(route('sketchbook.store'), [
            'title' => 'Too many points',
            'strokes' => [$strokeWithTooManyPoints],
        ])
        ->assertSessionHasErrors('strokes.0.points');

    $totalTooManyStrokes = [];

    for ($index = 0; $index < 11; $index++) {
        $totalTooManyStrokes[] = [
            'tool' => 'pen',
            'color' => '#1c1917',
            'size' => 4,
            'points' => array_fill(0, 2000, [10, 10]),
        ];
    }

    $this->actingAs($user)
        ->post(route('sketchbook.store'), [
            'title' => 'Too many total points',
            'strokes' => $totalTooManyStrokes,
        ])
        ->assertSessionHasErrors('strokes');

    expect(Drawing::count())->toBe(0);
});

test('drawings can be updated and strokes are reconstructed', function () {
    $user = User::factory()->create();
    $drawing = Drawing::factory()->for($user)->create([
        'title' => 'Original',
        'strokes' => [],
    ]);
    $strokes = sampleDrawingStrokes();

    $response = $this->actingAs($user)
        ->from(route('sketchbook.show', $drawing))
        ->patch(route('sketchbook.update', $drawing), [
            'title' => 'Updated sketch',
            'strokes' => $strokes,
        ]);

    $response->assertRedirect(route('sketchbook.show', $drawing))
        ->assertSessionHas('success', 'Drawing saved.');

    $drawing->refresh();

    expect($drawing->title)->toBe('Updated sketch')
        ->and($drawing->strokes)->toBe($strokes);

    $this->actingAs($user)
        ->get(route('sketchbook.show', $drawing))
        ->assertInertia(fn (Assert $page) => $page
            ->where('drawing.title', 'Updated sketch')
            ->where('drawing.strokes', $strokes)
            ->where('drawing.strokesCount', 2)
        );
});

test('drawing updates validate stroke data', function () {
    $user = User::factory()->create();
    $drawing = Drawing::factory()->for($user)->create();

    $this->actingAs($user)
        ->patch(route('sketchbook.update', $drawing), [
            'title' => '',
            'strokes' => [
                [
                    'tool' => 'spray',
                    'color' => '#gggggg',
                    'size' => 0,
                    'points' => [],
                ],
            ],
        ])
        ->assertSessionHasErrors([
            'title',
            'strokes.0.tool',
            'strokes.0.color',
            'strokes.0.size',
            'strokes.0.points',
        ]);

    expect($drawing->refresh()->title)->not->toBe('');
});

test('users cannot view update or delete another users drawing', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();
    $drawing = Drawing::factory()->for($owner)->create(['title' => 'Private sketch']);

    $this->actingAs($otherUser)
        ->get(route('sketchbook.show', $drawing))
        ->assertForbidden();

    $this->actingAs($otherUser)
        ->patch(route('sketchbook.update', $drawing), [
            'title' => 'Hijacked',
            'strokes' => sampleDrawingStrokes(),
        ])
        ->assertForbidden();

    $this->actingAs($otherUser)
        ->delete(route('sketchbook.destroy', $drawing))
        ->assertForbidden();

    expect($drawing->refresh()->title)->toBe('Private sketch');
    $this->assertDatabaseHas('drawings', ['id' => $drawing->id]);
});

test('authenticated users can delete their own drawing', function () {
    $user = User::factory()->create();
    $drawing = Drawing::factory()->for($user)->create();

    $response = $this->actingAs($user)
        ->delete(route('sketchbook.destroy', $drawing));

    $response->assertRedirect(route('sketchbook'))
        ->assertSessionHas('success', 'Drawing deleted.');

    $this->assertDatabaseMissing('drawings', ['id' => $drawing->id]);
});
