<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class HomeController extends Controller
{
    /**
     * Send visitors to the dashboard or login screen.
     */
    public function __invoke(Request $request): RedirectResponse
    {
        return redirect()->route($request->user() ? 'dashboard' : 'login');
    }
}
