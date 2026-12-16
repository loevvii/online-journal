<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HabitCompletionController;
use App\Http\Controllers\HabitController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\JournalController;
use App\Http\Controllers\NoteCategoryController;
use App\Http\Controllers\NotesController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\SketchbookController;
use App\Http\Controllers\TodoController;
use App\Http\Controllers\TodoListController;
use App\Http\Controllers\TodoTaskController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/health', HealthController::class)->name('health');

Route::middleware('guest')->group(function (): void {
    Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('/register', [RegisteredUserController::class, 'store']);
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])->middleware('throttle:login');
});

Route::middleware('auth')->group(function (): void {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');
    Route::get('/journal', [JournalController::class, 'index'])->name('journal');

    Route::get('/notes', [NotesController::class, 'index'])->name('notes');
    Route::post('/notes', [NotesController::class, 'store'])->name('notes.store');
    Route::get('/notes/{note}', [NotesController::class, 'show'])->name('notes.show');
    Route::patch('/notes/{note}', [NotesController::class, 'update'])->name('notes.update');
    Route::delete('/notes/{note}', [NotesController::class, 'destroy'])->name('notes.destroy');
    Route::post('/note-categories', [NoteCategoryController::class, 'store'])->name('note-categories.store');
    Route::delete('/note-categories/{noteCategory}', [NoteCategoryController::class, 'destroy'])->name('note-categories.destroy');

    Route::get('/todos', [TodoController::class, 'index'])->name('todos');
    Route::post('/todos/lists', [TodoListController::class, 'store'])->name('todo-lists.store');
    Route::patch('/todos/lists/{todoList}', [TodoListController::class, 'update'])->name('todo-lists.update');
    Route::delete('/todos/lists/{todoList}', [TodoListController::class, 'destroy'])->name('todo-lists.destroy');
    Route::post('/todos/tasks', [TodoTaskController::class, 'store'])->name('todo-tasks.store');
    Route::patch('/todos/tasks/{todoTask}', [TodoTaskController::class, 'update'])->name('todo-tasks.update');
    Route::delete('/todos/tasks/{todoTask}', [TodoTaskController::class, 'destroy'])->name('todo-tasks.destroy');

    Route::get('/habits', [HabitController::class, 'index'])->name('habits');
    Route::post('/habits', [HabitController::class, 'store'])->name('habits.store');
    Route::patch('/habits/{habit}', [HabitController::class, 'update'])->name('habits.update');
    Route::delete('/habits/{habit}', [HabitController::class, 'destroy'])->name('habits.destroy');
    Route::post('/habits/{habit}/completions', [HabitCompletionController::class, 'store'])->name('habits.completions.store');
    Route::delete('/habits/{habit}/completions/{date}', [HabitCompletionController::class, 'destroy'])->name('habits.completions.destroy');

    Route::get('/sketchbook', [SketchbookController::class, 'index'])->name('sketchbook');
    Route::get('/sketchbook/create', [SketchbookController::class, 'create'])->name('sketchbook.create');
    Route::post('/sketchbook', [SketchbookController::class, 'store'])->name('sketchbook.store');
    Route::get('/sketchbook/{drawing}', [SketchbookController::class, 'show'])->name('sketchbook.show');
    Route::patch('/sketchbook/{drawing}', [SketchbookController::class, 'update'])->name('sketchbook.update');
    Route::delete('/sketchbook/{drawing}', [SketchbookController::class, 'destroy'])->name('sketchbook.destroy');
    Route::get('/calendar', [CalendarController::class, 'index'])->name('calendar');
    Route::get('/settings', [SettingsController::class, 'index'])->name('settings');
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
});
