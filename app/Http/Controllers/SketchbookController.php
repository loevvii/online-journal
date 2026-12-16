<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class SketchbookController extends Controller
{
    /**
     * Display the sketchbook page.
     */
    public function index(): Response
    {
        return Inertia::render('sketchbook/index');
    }
}
