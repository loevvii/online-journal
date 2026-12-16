<?php

namespace App\Http\Controllers;

use App\Services\CalendarService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CalendarController extends Controller
{
    /**
     * Display the calendar with real notes, tasks, and habit activity.
     */
    public function index(Request $request, CalendarService $calendarService): Response
    {
        $user = $this->authenticatedUser($request);

        $view = $calendarService->monthView(
            $user,
            $request->filled('month') ? $request->string('month')->toString() : null,
            $request->filled('date') ? $request->string('date')->toString() : null,
        );

        return Inertia::render('calendar/index', [
            'calendar' => [
                'month' => $view['month'],
                'selectedDate' => $view['selectedDate'],
                'today' => $view['today'],
                'activity' => $view['activity'],
            ],
            'agenda' => $view['agenda'],
        ]);
    }
}
