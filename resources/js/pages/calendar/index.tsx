import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { index as calendarIndex } from '@/actions/App/Http/Controllers/CalendarController';
import { show as showNote } from '@/actions/App/Http/Controllers/NotesController';
import { Calendar } from '@/components/calendar';
import { DashboardCard } from '@/components/dashboard-card';
import { PageHeader } from '@/components/page-header';
import AppLayout from '@/layouts/app-layout';
import { formatLongDate, parseDateKey } from '@/lib/dates';
import { secondaryButtonClassName } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { habits, todos } from '@/routes';
import type {
    CalendarAgenda,
    CalendarMonthView,
    TaskPriority,
} from '@/types/daybook';

type CalendarIndexProps = {
    calendar: CalendarMonthView;
    agenda: CalendarAgenda;
};

const priorityBadgeClasses: Record<TaskPriority, string> = {
    low: 'border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300',
    medium: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
    high: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300',
};

export default function CalendarIndex({
    calendar,
    agenda,
}: CalendarIndexProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);

    function visitCalendar(query: { month?: string; date?: string }) {
        const params: Record<string, string> = {};

        if (query.month) {
            params.month = query.month;
        }

        if (query.date) {
            params.date = query.date;
        }

        router.get(calendarIndex.url(), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => {
                setIsLoading(true);
                setLoadError(null);
            },
            onFinish: () => setIsLoading(false),
            onNetworkError: () => {
                setLoadError(
                    'Unable to load the calendar. Check your connection and try again.',
                );
            },
            onHttpException: () => {
                setLoadError(
                    'Something went wrong while loading the calendar.',
                );
            },
        });
    }

    function retry() {
        visitCalendar({
            month: calendar.month,
            date: calendar.selectedDate,
        });
    }

    return (
        <AppLayout>
            <Head title="Calendar" />

            <div className="flex flex-col gap-4">
                <PageHeader
                    title="Calendar"
                    description="See notes created, tasks due, and habit activity across the month."
                />

                {loadError && (
                    <div
                        role="alert"
                        className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                    >
                        <p>{loadError}</p>
                        <button
                            type="button"
                            onClick={retry}
                            className={secondaryButtonClassName}
                        >
                            Try again
                        </button>
                    </div>
                )}

                <div
                    className={cn(
                        'grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start',
                        isLoading && 'opacity-60',
                    )}
                    aria-busy={isLoading}
                >
                    <section className="min-w-0 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                        <Calendar
                            month={calendar.month}
                            selectedDate={calendar.selectedDate}
                            today={calendar.today}
                            activity={calendar.activity}
                            onMonthChange={(month) => visitCalendar({ month })}
                            onSelectDate={(date) =>
                                visitCalendar({ month: calendar.month, date })
                            }
                            onToday={() =>
                                visitCalendar({
                                    month: calendar.today.slice(0, 7),
                                    date: calendar.today,
                                })
                            }
                        />

                        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-stone-100 pt-3 text-[11px] text-stone-500 dark:border-stone-800 dark:text-stone-400">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="size-1.5 rounded-full bg-sky-500" />
                                Notes created
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="size-1.5 rounded-full bg-amber-500" />
                                Tasks due
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="size-1.5 rounded-full bg-emerald-500" />
                                Habit completions
                            </span>
                        </div>
                    </section>

                    <DashboardCard
                        title="Agenda"
                        description={formatLongDate(parseDateKey(agenda.date))}
                        className="lg:sticky lg:top-4"
                    >
                        <div className="flex flex-col gap-5">
                            <section>
                                <h3 className="mb-2 text-[11px] font-semibold tracking-wide text-stone-500 uppercase dark:text-stone-400">
                                    Notes
                                    {agenda.notes.length > 0 && (
                                        <span className="ml-1.5 font-normal">
                                            ({agenda.notes.length})
                                        </span>
                                    )}
                                </h3>
                                {agenda.notes.length === 0 ? (
                                    <p className="text-xs text-stone-500 dark:text-stone-400">
                                        No notes created on this day.
                                    </p>
                                ) : (
                                    <ul className="flex flex-col gap-1">
                                        {agenda.notes.map((note) => (
                                            <li key={note.id}>
                                                <Link
                                                    href={showNote(note.id)}
                                                    className="flex min-h-9 items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm text-stone-800 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:text-stone-200 dark:hover:bg-stone-800/60"
                                                >
                                                    <span className="min-w-0 truncate">
                                                        {note.title}
                                                    </span>
                                                    {note.category && (
                                                        <span className="shrink-0 rounded-full border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] text-stone-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-400">
                                                            {note.category}
                                                        </span>
                                                    )}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>

                            <section className="border-t border-stone-100 pt-4 dark:border-stone-800">
                                <h3 className="mb-2 text-[11px] font-semibold tracking-wide text-stone-500 uppercase dark:text-stone-400">
                                    Tasks
                                    {agenda.tasks.length > 0 && (
                                        <span className="ml-1.5 font-normal">
                                            ({agenda.tasks.length})
                                        </span>
                                    )}
                                </h3>
                                {agenda.tasks.length === 0 ? (
                                    <p className="text-xs text-stone-500 dark:text-stone-400">
                                        No tasks due on this day.
                                    </p>
                                ) : (
                                    <ul className="flex flex-col gap-1">
                                        {agenda.tasks.map((task) => (
                                            <li key={task.id}>
                                                <Link
                                                    href={todos({
                                                        query: {
                                                            list: task.todoListId,
                                                        },
                                                    })}
                                                    className="flex min-h-9 flex-col gap-0.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:hover:bg-stone-800/60"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span
                                                            className={cn(
                                                                'min-w-0 truncate text-sm',
                                                                task.isCompleted
                                                                    ? 'text-stone-400 line-through dark:text-stone-500'
                                                                    : 'text-stone-800 dark:text-stone-200',
                                                            )}
                                                        >
                                                            {task.title}
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize',
                                                                priorityBadgeClasses[
                                                                    task
                                                                        .priority
                                                                ],
                                                            )}
                                                        >
                                                            {task.priority}
                                                        </span>
                                                    </div>
                                                    <span className="text-[10px] text-stone-500 dark:text-stone-400">
                                                        {task.listName ??
                                                            'Tasks'}
                                                        {task.isCompleted
                                                            ? ' · Completed'
                                                            : ''}
                                                    </span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>

                            <section className="border-t border-stone-100 pt-4 dark:border-stone-800">
                                <h3 className="mb-2 text-[11px] font-semibold tracking-wide text-stone-500 uppercase dark:text-stone-400">
                                    Habits
                                    {agenda.habits.length > 0 && (
                                        <span className="ml-1.5 font-normal">
                                            ({agenda.habits.length})
                                        </span>
                                    )}
                                </h3>
                                {agenda.habits.length === 0 ? (
                                    <p className="text-xs text-stone-500 dark:text-stone-400">
                                        No habit activity on this day.
                                    </p>
                                ) : (
                                    <ul className="flex flex-col gap-1">
                                        {agenda.habits.map((habit) => (
                                            <li key={habit.id}>
                                                <Link
                                                    href={habits({
                                                        query: {
                                                            date: calendar.selectedDate,
                                                        },
                                                    })}
                                                    className="flex min-h-9 items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:hover:bg-stone-800/60"
                                                >
                                                    <span className="flex min-w-0 items-center gap-2">
                                                        <span
                                                            className="size-2.5 shrink-0 rounded-full"
                                                            style={{
                                                                backgroundColor:
                                                                    habit.color,
                                                            }}
                                                            aria-hidden="true"
                                                        />
                                                        <span className="truncate text-stone-800 dark:text-stone-200">
                                                            {habit.name}
                                                        </span>
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            'shrink-0 text-[10px] font-medium',
                                                            habit.completed
                                                                ? 'text-emerald-600 dark:text-emerald-400'
                                                                : 'text-stone-400 dark:text-stone-500',
                                                        )}
                                                    >
                                                        {habit.completed
                                                            ? 'Completed'
                                                            : habit.scheduled
                                                              ? 'Scheduled'
                                                              : 'Not completed'}
                                                    </span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        </div>
                    </DashboardCard>
                </div>
            </div>
        </AppLayout>
    );
}
