import { useState } from 'react';
import { Icon } from '@/components/icons';
import {
    formatDateKey,
    formatLongDate,
    formatMonthKey,
    formatMonthYear,
    parseDateKey,
} from '@/lib/dates';
import { iconButtonClassName } from '@/lib/styles';
import { cn } from '@/lib/utils';
import type { CalendarActivity } from '@/types/daybook';

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type CalendarDay = {
    date: Date;
    key: string;
    inCurrentMonth: boolean;
};

type CalendarProps = {
    month: string;
    selectedDate: string;
    today: string;
    activity?: Record<string, CalendarActivity>;
    compact?: boolean;
    onMonthChange?: (month: string) => void;
    onSelectDate?: (date: string) => void;
    onToday?: () => void;
};

export function Calendar({
    month,
    selectedDate,
    today,
    activity = {},
    compact = false,
    onMonthChange,
    onSelectDate,
    onToday,
}: CalendarProps) {
    const [fallbackMonth, setFallbackMonth] = useState(month);
    const [fallbackSelectedDate, setFallbackSelectedDate] =
        useState(selectedDate);
    const activeMonth = onMonthChange ? month : fallbackMonth;
    const activeSelectedDate = onSelectDate
        ? selectedDate
        : fallbackSelectedDate;

    const monthDate = parseDateKey(`${activeMonth}-01`);
    const year = monthDate.getFullYear();
    const monthIndex = monthDate.getMonth();
    const firstWeekday = new Date(year, monthIndex, 1, 12).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0, 12).getDate();
    const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

    const days: CalendarDay[] = Array.from(
        { length: totalCells },
        (_, index) => {
            const date = new Date(
                year,
                monthIndex,
                index - firstWeekday + 1,
                12,
            );

            return {
                date,
                key: formatDateKey(date),
                inCurrentMonth: date.getMonth() === monthIndex,
            };
        },
    );

    function changeMonth(offset: number) {
        const nextMonth = formatMonthKey(
            new Date(year, monthIndex + offset, 1, 12),
        );

        if (onMonthChange) {
            onMonthChange(nextMonth);
        } else {
            setFallbackMonth(nextMonth);
            setFallbackSelectedDate(`${nextMonth}-01`);
        }
    }

    function selectDate(key: string) {
        if (onSelectDate) {
            onSelectDate(key);
        } else {
            setFallbackSelectedDate(key);
            setFallbackMonth(key.slice(0, 7));
        }
    }

    function selectToday() {
        if (onToday) {
            onToday();
        } else {
            const todayDate = parseDateKey(today);
            const todayMonth = formatMonthKey(todayDate);

            if (onMonthChange) {
                onMonthChange(todayMonth);
            } else {
                setFallbackMonth(todayMonth);
            }

            if (onSelectDate) {
                onSelectDate(today);
            } else {
                setFallbackSelectedDate(today);
            }
        }
    }

    return (
        <div
            className={cn('flex min-w-0 flex-col', compact ? 'gap-2' : 'gap-3')}
        >
            <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                    <button
                        type="button"
                        onClick={() => changeMonth(-1)}
                        aria-label="Previous month"
                        className={cn(
                            iconButtonClassName,
                            compact && 'lg:min-h-9 lg:min-w-9',
                        )}
                    >
                        <Icon name="chevronLeft" className="size-4" />
                    </button>
                    <h3
                        aria-live="polite"
                        className="min-w-0 text-center text-sm font-semibold whitespace-nowrap text-stone-900 dark:text-stone-100"
                    >
                        {formatMonthYear(monthDate)}
                    </h3>
                    <button
                        type="button"
                        onClick={() => changeMonth(1)}
                        aria-label="Next month"
                        className={cn(
                            iconButtonClassName,
                            compact && 'lg:min-h-9 lg:min-w-9',
                        )}
                    >
                        <Icon name="chevronRight" className="size-4" />
                    </button>
                </div>
                <button
                    type="button"
                    onClick={selectToday}
                    className={cn(
                        'min-h-10 rounded-lg px-2.5 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100',
                        compact && 'lg:min-h-9',
                    )}
                >
                    Today
                </button>
            </div>

            <div
                className={cn(
                    'grid grid-cols-7',
                    compact ? 'gap-1 lg:gap-0.5' : 'gap-1.5',
                )}
            >
                {WEEKDAY_HEADERS.map((weekday) => (
                    <span
                        key={weekday}
                        className="py-0.5 text-center text-[10px] font-medium text-stone-400 sm:text-[11px] dark:text-stone-500"
                        aria-hidden="true"
                    >
                        {weekday}
                    </span>
                ))}

                {days.map(({ date, key, inCurrentMonth }) => {
                    const selected = key === activeSelectedDate;
                    const isToday = key === today;
                    const dayActivity = activity[key];
                    const noteCount = dayActivity?.notes ?? 0;
                    const taskCount = dayActivity?.tasks ?? 0;
                    const habitCount = dayActivity?.habits ?? 0;
                    const activityParts = [
                        noteCount > 0
                            ? `${noteCount} ${noteCount === 1 ? 'note' : 'notes'}`
                            : null,
                        taskCount > 0
                            ? `${taskCount} ${taskCount === 1 ? 'task' : 'tasks'}`
                            : null,
                        habitCount > 0
                            ? `${habitCount} ${habitCount === 1 ? 'habit completion' : 'habit completions'}`
                            : null,
                    ].filter((part): part is string => part !== null);

                    return (
                        <button
                            key={key}
                            type="button"
                            onClick={() => selectDate(key)}
                            aria-pressed={selected}
                            aria-current={isToday ? 'date' : undefined}
                            aria-label={`${formatLongDate(date)}${activityParts.length > 0 ? `, ${activityParts.join(', ')}` : ''}`}
                            className={cn(
                                'relative flex min-w-0 flex-col items-center justify-center rounded-lg text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500',
                                compact
                                    ? 'min-h-9 sm:min-h-10 sm:text-sm lg:min-h-7'
                                    : 'min-h-10 text-sm sm:min-h-11',
                                selected
                                    ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                                    : inCurrentMonth
                                      ? 'text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'
                                      : 'text-stone-300 hover:bg-stone-50 dark:text-stone-600 dark:hover:bg-stone-900',
                                isToday &&
                                    !selected &&
                                    'ring-1 ring-emerald-500 dark:ring-emerald-400',
                            )}
                        >
                            <span>{date.getDate()}</span>
                            <span
                                className="absolute bottom-1 flex h-1 items-center gap-0.5"
                                aria-hidden="true"
                            >
                                {noteCount > 0 && (
                                    <span className="size-1 rounded-full bg-sky-500 dark:bg-sky-400" />
                                )}
                                {taskCount > 0 && (
                                    <span className="size-1 rounded-full bg-amber-500 dark:bg-amber-400" />
                                )}
                                {habitCount > 0 && (
                                    <span className="size-1 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                                )}
                            </span>
                        </button>
                    );
                })}
            </div>

            <p className="text-[11px] text-stone-500 dark:text-stone-400">
                Selected:{' '}
                <span className="font-medium text-stone-700 dark:text-stone-200">
                    {formatLongDate(parseDateKey(activeSelectedDate))}
                </span>
            </p>
        </div>
    );
}
