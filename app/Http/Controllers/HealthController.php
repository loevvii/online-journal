<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Throwable;

class HealthController extends Controller
{
    /**
     * Verify the application is running and the database is reachable.
     */
    public function __invoke(): JsonResponse
    {
        try {
            DB::connection()->getPdo();
            DB::select('select 1');
        } catch (Throwable $exception) {
            report($exception);

            return response()->json(['status' => 'unhealthy'], 503);
        }

        return response()->json(['status' => 'ok']);
    }
}
