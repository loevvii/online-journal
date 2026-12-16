<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class JournalController extends Controller
{
    /**
     * Display the journal page.
     */
    public function index(): Response
    {
        return Inertia::render('journal/index');
    }
}
