<?php

use Inertia\Testing\AssertableInertia as Assert;

test('renders the application home page', function () {
    $response = $this->get(route('home'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('home')
        ->where('name', config('app.name'))
    );
});
