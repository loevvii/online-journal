import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    destroy as deleteHabit,
    index as habitsIndex,
} from '@/actions/App/Http/Controllers/HabitController';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { HabitCard } from '@/components/habits/habit-card';
import { HabitFormDialog } from '@/components/habits/habit-form-dialog';
import { HabitHeatmap } from '@/components/habit-heatmap';
import { Icon } from '@/components/icons';
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import AppLayout from '@/layouts/app-layout';
import {
    addDays,
    formatDateKey,
    formatLongDate,
    parseDateKey,
} from '@/lib/dates';
import {
    iconButtonClassName,
    primaryButtonClassName,
    secondaryButtonClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import type { HabitHeatmapData } from '@/lib/habits';
import type { HabitRecord } from '@/types/daybook';

type HabitsIndexProps = {
    habits: HabitRecord[];
    heatmap: HabitHeatmapData;
    availableYears: number[];
    selectedDate: string;
    today: string;
    filters: {
        year: number;
        date: string;
    };
};

export default function HabitsIndex({
    habits,
    heatmap,
    availableYears,
    selectedDate,
    today,
    filters,
}: HabitsIndexProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [editingHabit, setEditingHabit] = useState<HabitRecord | null>(null);
    const [deletingHabit, setDeletingHabit] = useState<HabitRecord | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const activeHabits = habits.filter((habit) => habit.isActive);
    const archivedHabits = habits.filter((habit) => !habit.isActive);
    const years = [...availableYears].sort((first, second) => first - second);
    const yearIndex = years.indexOf(heatmap.year);
    const previousYear = yearIndex > 0 ? years[yearIndex - 1] : null;
    const nextYear =
        yearIndex >= 0 && yearIndex < years.length - 1
            ? years[yearIndex + 1]
            : null;

    function visitHabits(overrides: { year?: number; date?: string }) {
        const year = overrides.year ?? filters.year;
        const date = overrides.date ?? selectedDate;

        router.get(
            habitsIndex.url(),
            {
                year: String(year),
                date,
            },
            {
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
                        'Unable to load your habits. Check your connection and try again.',
                    );
                },
                onHttpException: () => {
                    setLoadError('Something went wrong while loading habits.');
                },
            },
        );
    }

    function selectDate(date: string) {
        if (date > today) {
            return;
        }

        const dateYear = Number(date.slice(0, 4));
        const year = availableYears.includes(dateYear)
            ? dateYear
            : filters.year;

        visitHabits({ year, date });
    }

    function changeYear(year: number) {
        if (!availableYears.includes(year)) {
            return;
        }

        visitHabits({ year, date: selectedDate });
    }

    function openCreate() {
        setEditingHabit(null);
        setFormOpen(true);
    }

    function openEdit(habit: HabitRecord) {
        setEditingHabit(habit);
        setFormOpen(true);
    }

    function closeForm() {
        setFormOpen(false);
        setEditingHabit(null);
    }

    function handleDeleteHabit() {
        if (!deletingHabit) {
            return;
        }

        setDeleting(true);
        router.delete(deleteHabit.url(deletingHabit.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setDeletingHabit(null),
            onFinish: () => setDeleting(false),
        });
    }

    const selectedDateObject = parseDateKey(selectedDate);
    const previousDay = formatDateKey(addDays(selectedDateObject, -1));
    const nextDay = formatDateKey(addDays(selectedDateObject, 1));

    return (
        <AppLayout>
            <Head title="Habits" />

            <div className="flex flex-col gap-4">
                <PageHeader
                    title="Habits"
                    description="Build consistency one day at a time, track daily completions, and watch your streaks grow."
                    action={
                        <button
                            type="button"
                            onClick={openCreate}
                            className={primaryButtonClassName}
                        >
                            <Icon name="plus" className="size-4" />
                            <span>New habit</span>
                        </button>
                    }
                />

                {loadError && (
                    <div
                        role="alert"
                        className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                    >
                        <p>{loadError}</p>
                        <button
                            type="button"
                            onClick={() =>
                                visitHabits({
                                    year: filters.year,
                                    date: selectedDate,
                                })
                            }
                            className={secondaryButtonClassName}
                        >
                            Try again
                        </button>
                    </div>
                )}

                <div
                    className={cn(
                        'flex flex-col gap-4',
                        isLoading && 'opacity-60',
                    )}
                    aria-busy={isLoading}
                >
                    <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => selectDate(previousDay)}
                                aria-label="Previous day"
                                className={iconButtonClassName}
                            >
                                <Icon name="chevronLeft" className="size-4" />
                            </button>
                            <div className="min-w-0 px-1 text-center">
                                <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                    {selectedDate === today
                                        ? 'Today'
                                        : formatLongDate(selectedDateObject)}
                                </p>
                                {selectedDate === today && (
                                    <p className="text-xs text-stone-500 dark:text-stone-400">
                                        {formatLongDate(selectedDateObject)}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => selectDate(nextDay)}
                                disabled={selectedDate >= today}
                                aria-label="Next day"
                                className={cn(
                                    iconButtonClassName,
                                    'disabled:cursor-not-allowed disabled:opacity-40',
                                )}
                            >
                                <Icon name="chevronRight" className="size-4" />
                            </button>
                        </div>
                        {selectedDate !== today && (
                            <button
                                type="button"
                                onClick={() => selectDate(today)}
                                className={secondaryButtonClassName}
                            >
                                Today
                            </button>
                        )}
                    </section>

                    <section className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                Active habits
                            </h2>
                            <span className="text-xs text-stone-500 dark:text-stone-400">
                                {activeHabits.length}
                            </span>
                        </div>

                        {activeHabits.length === 0 ? (
                            <EmptyState
                                icon="habits"
                                title="No active habits yet"
                                description="Create a habit to start tracking daily completions and build your heatmap."
                                action={
                                    <button
                                        type="button"
                                        onClick={openCreate}
                                        className={primaryButtonClassName}
                                    >
                                        <Icon name="plus" className="size-4" />
                                        <span>Create habit</span>
                                    </button>
                                }
                            />
                        ) : (
                            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                                {activeHabits.map((habit) => (
                                    <HabitCard
                                        key={habit.id}
                                        habit={habit}
                                        selectedDate={selectedDate}
                                        onEdit={openEdit}
                                        onDelete={setDeletingHabit}
                                    />
                                ))}
                            </div>
                        )}
                    </section>

                    {archivedHabits.length > 0 && (
                        <section className="flex flex-col gap-3">
                            <div className="flex items-center justify-between gap-2">
                                <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                    Archived habits
                                </h2>
                                <span className="text-xs text-stone-500 dark:text-stone-400">
                                    {archivedHabits.length}
                                </span>
                            </div>
                            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                                {archivedHabits.map((habit) => (
                                    <HabitCard
                                        key={habit.id}
                                        habit={habit}
                                        selectedDate={selectedDate}
                                        onEdit={openEdit}
                                        onDelete={setDeletingHabit}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    <section className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                    Yearly activity
                                </h2>
                                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                                    Intensity reflects the share of scheduled
                                    habits completed each day.
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        previousYear !== null &&
                                        changeYear(previousYear)
                                    }
                                    disabled={previousYear === null}
                                    aria-label="Previous year"
                                    className={cn(
                                        iconButtonClassName,
                                        'disabled:cursor-not-allowed disabled:opacity-40',
                                    )}
                                >
                                    <Icon
                                        name="chevronLeft"
                                        className="size-4"
                                    />
                                </button>
                                <span className="min-w-12 text-center text-sm font-semibold text-stone-900 dark:text-stone-100">
                                    {heatmap.year}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        nextYear !== null &&
                                        changeYear(nextYear)
                                    }
                                    disabled={nextYear === null}
                                    aria-label="Next year"
                                    className={cn(
                                        iconButtonClassName,
                                        'disabled:cursor-not-allowed disabled:opacity-40',
                                    )}
                                >
                                    <Icon
                                        name="chevronRight"
                                        className="size-4"
                                    />
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            <StatCard
                                label="Total completions"
                                value={heatmap.summary.totalCompletions}
                            />
                            <StatCard
                                label="Current streak"
                                value={`${heatmap.summary.currentStreak} ${heatmap.summary.currentStreak === 1 ? 'day' : 'days'}`}
                            />
                            <StatCard
                                label="Best streak"
                                value={`${heatmap.summary.bestStreak} ${heatmap.summary.bestStreak === 1 ? 'day' : 'days'}`}
                            />
                            <StatCard
                                label="Completion rate"
                                value={`${heatmap.summary.completionRate}%`}
                            />
                        </div>

                        <HabitHeatmap
                            weeks={heatmap.weeks}
                            selectedDate={selectedDate}
                            onSelectDate={selectDate}
                        />
                    </section>
                </div>
            </div>

            {formOpen && (
                <HabitFormDialog habit={editingHabit} onClose={closeForm} />
            )}

            <ConfirmDialog
                open={deletingHabit !== null}
                title="Delete habit"
                description={
                    deletingHabit
                        ? `Delete "${deletingHabit.name}" and all of its completion history? This cannot be undone.`
                        : ''
                }
                processing={deleting}
                onConfirm={handleDeleteHabit}
                onClose={() => {
                    if (!deleting) {
                        setDeletingHabit(null);
                    }
                }}
            />
        </AppLayout>
    );
}
