<?php

use Illuminate\Support\Facades\DB;

test('health endpoint reports ok when the database is reachable', function () {
    $response = $this->getJson('/health');

    $response->assertOk()
        ->assertExactJson(['status' => 'ok']);
});

test('health endpoint reports service unavailable when the database fails', function () {
    $originalDefault = config('database.default');

    config([
        'database.default' => 'health_failing',
        'database.connections.health_failing' => [
            'driver' => 'sqlite',
            'database' => database_path('missing/health-check.sqlite'),
            'prefix' => '',
            'foreign_key_constraints' => true,
        ],
    ]);
    DB::purge('health_failing');

    try {
        $response = $this->getJson('/health');

        $response->assertStatus(503)
            ->assertExactJson(['status' => 'unhealthy']);
    } finally {
        config(['database.default' => $originalDefault]);
        DB::purge('health_failing');
    }
});
