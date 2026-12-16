<?php

use App\Models\User;

test('redirects guests from the home page to login', function () {
    $this->get(route('home'))->assertRedirect(route('login'));
});

test('redirects authenticated users from the home page to the dashboard', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('home'))
        ->assertRedirect(route('dashboard'));
});
