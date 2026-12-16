<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class HabitController extends Controller
{
    /**
     * Display the habits page.
     */
    public function index(): Response
    {
        return Inertia::render('habits/index');
    }
}
