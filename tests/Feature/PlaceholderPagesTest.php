<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('redirects guests from protected pages to login', function (string $routeName) {
    $this->get(route($routeName))->assertRedirect(route('login'));
})->with([
    'journal',
    'habits',
    'sketchbook',
    'calendar',
    'settings',
]);

test('renders each protected page for authenticated users', function (string $routeName, string $component) {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route($routeName))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component($component));
})->with([
    ['journal', 'journal/index'],
    ['habits', 'habits/index'],
    ['sketchbook', 'sketchbook/index'],
    ['calendar', 'calendar/index'],
    ['settings', 'settings/index'],
]);

test('redirects authenticated users away from guest pages', function (string $routeName) {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route($routeName))
        ->assertRedirect(route('dashboard'));
})->with([
    'login',
    'register',
]);
