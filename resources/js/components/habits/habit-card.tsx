import { router } from '@inertiajs/react';
import { useState } from 'react';
import {
    destroy as destroyCompletion,
    store as storeCompletion,
} from '@/actions/App/Http/Controllers/HabitCompletionController';
import { update as updateHabit } from '@/actions/App/Http/Controllers/HabitController';
import { Icon } from '@/components/icons';
import { formatDateOnly } from '@/lib/dates';
import { HABIT_WEEKDAY_OPTIONS } from '@/lib/habits';
import { secondaryButtonClassName } from '@/lib/styles';
import { cn } from '@/lib/utils';
import type { HabitRecord } from '@/types/daybook';

type HabitCardProps = {
    habit: HabitRecord;
    selectedDate: string;
    onEdit: (habit: HabitRecord) => void;
    onDelete: (habit: HabitRecord) => void;
};

const iconActionClassName =
    'inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 disabled:opacity-50 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100';

export function HabitCard({
    habit,
    selectedDate,
    onEdit,
    onDelete,
}: HabitCardProps) {
    const [toggling, setToggling] = useState(false);
    const [archiving, setArchiving] = useState(false);

    function toggleCompletion() {
        setToggling(true);
        const options = {
            preserveScroll: true,
            preserveState: true,
            onFinish: () => setToggling(false),
        };

        if (habit.isCompletedOnDate) {
            router.delete(
                destroyCompletion.url({ habit: habit.id, date: selectedDate }),
                options,
            );
        } else {
            router.post(
                storeCompletion.url(habit.id),
                { date: selectedDate },
                options,
            );
        }
    }

    function toggleActive() {
        setArchiving(true);
        router.patch(
            updateHabit.url(habit.id),
            { is_active: !habit.isActive },
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: () => setArchiving(false),
            },
        );
    }

    return (
        <article
            className={cn(
                'flex min-w-0 flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900',
                !habit.isActive && 'opacity-75',
            )}
        >
            <div className="flex items-start gap-3">
                <span
                    className="mt-1 size-3.5 shrink-0 rounded-full"
                    style={{ backgroundColor: habit.color }}
                    aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold break-words text-stone-900 dark:text-stone-100">
                            {habit.name}
                        </h3>
                        {!habit.isActive && (
                            <span className="rounded-full border border-stone-200 bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-400">
                                Archived
                            </span>
                        )}
                    </div>
                    {habit.description && (
                        <p className="mt-1 text-xs leading-5 text-stone-600 dark:text-stone-400">
                            {habit.description}
                        </p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-1">
                        {HABIT_WEEKDAY_OPTIONS.map((day) => {
                            const scheduled = habit.scheduledWeekdays.includes(
                                day.value,
                            );

                            return (
                                <span
                                    key={day.value}
                                    className={cn(
                                        'rounded-md border px-1.5 py-0.5 text-[10px] font-medium',
                                        scheduled
                                            ? 'border-stone-300 bg-stone-100 text-stone-700 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200'
                                            : 'border-transparent text-stone-300 dark:text-stone-600',
                                    )}
                                >
                                    {day.label}
                                </span>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {habit.isActive &&
                    (habit.isScheduledOnDate ? (
                        <button
                            type="button"
                            role="checkbox"
                            aria-checked={habit.isCompletedOnDate}
                            disabled={toggling}
                            onClick={toggleCompletion}
                            className={cn(
                                'inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 disabled:opacity-60',
                                habit.isCompletedOnDate
                                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:hover:bg-stone-800',
                            )}
                        >
                            <span
                                className={cn(
                                    'flex size-4 items-center justify-center rounded border',
                                    habit.isCompletedOnDate
                                        ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-emerald-950'
                                        : 'border-stone-300 bg-white dark:border-stone-600 dark:bg-stone-900',
                                )}
                                aria-hidden="true"
                            >
                                {habit.isCompletedOnDate && (
                                    <Icon name="check" className="size-3" />
                                )}
                            </span>
                            <span>
                                {habit.isCompletedOnDate
                                    ? 'Completed'
                                    : 'Mark complete'}
                            </span>
                        </button>
                    ) : (
                        <span className="inline-flex min-h-10 items-center rounded-lg border border-dashed border-stone-200 px-3 text-xs text-stone-400 dark:border-stone-800 dark:text-stone-500">
                            Not scheduled this day
                        </span>
                    ))}

                <div className="ml-auto flex flex-wrap items-center justify-end gap-1">
                    <button
                        type="button"
                        onClick={toggleActive}
                        disabled={archiving}
                        className={cn(
                            secondaryButtonClassName,
                            'min-h-9 px-2.5 py-1.5 text-xs',
                        )}
                    >
                        {archiving
                            ? 'Saving…'
                            : habit.isActive
                              ? 'Archive'
                              : 'Activate'}
                    </button>
                    <button
                        type="button"
                        onClick={() => onEdit(habit)}
                        aria-label={`Edit ${habit.name}`}
                        className={iconActionClassName}
                    >
                        <Icon name="edit" className="size-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete(habit)}
                        aria-label={`Delete ${habit.name}`}
                        className={cn(
                            iconActionClassName,
                            'hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-300',
                        )}
                    >
                        <Icon name="trash" className="size-4" />
                    </button>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-stone-100 pt-3 text-[11px] text-stone-500 dark:border-stone-800 dark:text-stone-400">
                <span>
                    {habit.completionsCount}{' '}
                    {habit.completionsCount === 1
                        ? 'completion'
                        : 'completions'}
                </span>
                {habit.recentCompletions.length > 0 ? (
                    <span className="flex flex-wrap items-center gap-1">
                        <span>Recent:</span>
                        {habit.recentCompletions.map((date) => (
                            <span
                                key={date}
                                className="rounded-full bg-stone-100 px-1.5 py-0.5 dark:bg-stone-800"
                            >
                                {formatDateOnly(date)}
                            </span>
                        ))}
                    </span>
                ) : (
                    <span>No completions yet</span>
                )}
            </div>
        </article>
    );
}
