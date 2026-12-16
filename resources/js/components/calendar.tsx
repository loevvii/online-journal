import { useState } from 'react';
import { Icon } from '@/components/icons';
import {
    formatDateKey,
    formatLongDate,
    formatMonthYear,
    isSameDay,
    startOfDay,
} from '@/lib/dates';
import { iconButtonClassName } from '@/lib/styles';
import { cn } from '@/lib/utils';

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type CalendarDay = {
    date: Date;
    key: string;
    inCurrentMonth: boolean;
};

export function Calendar() {
    const [today] = useState(() => startOfDay(new Date()));
    const [viewDate, setViewDate] = useState(
        () => new Date(today.getFullYear(), today.getMonth(), 1, 12),
    );
    const [selectedDate, setSelectedDate] = useState(today);

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstWeekday = new Date(year, month, 1, 12).getDay();
    const daysInMonth = new Date(year, month + 1, 0, 12).getDate();
    const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

    const days: CalendarDay[] = Array.from(
        { length: totalCells },
        (_, index) => {
            const date = new Date(year, month, index - firstWeekday + 1, 12);

            return {
                date,
                key: formatDateKey(date),
                inCurrentMonth: date.getMonth() === month,
            };
        },
    );

    function changeMonth(offset: number) {
        setViewDate(new Date(year, month + offset, 1, 12));
    }

    function selectToday() {
        setViewDate(new Date(today.getFullYear(), today.getMonth(), 1, 12));
        setSelectedDate(today);
    }

    return (
        <div className="flex min-w-0 flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                    <button
                        type="button"
                        onClick={() => changeMonth(-1)}
                        aria-label="Previous month"
                        className={cn(
                            iconButtonClassName,
                            'lg:min-h-9 lg:min-w-9',
                        )}
                    >
                        <Icon name="chevronLeft" className="size-4" />
                    </button>
                    <h3
                        aria-live="polite"
                        className="min-w-0 text-center text-sm font-semibold whitespace-nowrap text-stone-900 dark:text-stone-100"
                    >
                        {formatMonthYear(viewDate)}
                    </h3>
                    <button
                        type="button"
                        onClick={() => changeMonth(1)}
                        aria-label="Next month"
                        className={cn(
                            iconButtonClassName,
                            'lg:min-h-9 lg:min-w-9',
                        )}
                    >
                        <Icon name="chevronRight" className="size-4" />
                    </button>
                </div>
                <button
                    type="button"
                    onClick={selectToday}
                    className="min-h-10 rounded-lg px-2.5 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 lg:min-h-9 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                >
                    Today
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1 lg:gap-0.5">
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
                    const selected = isSameDay(date, selectedDate);
                    const isToday = isSameDay(date, today);
                    const hasActivity =
                        inCurrentMonth && date.getDate() % 5 === 0;

                    return (
                        <button
                            key={key}
                            type="button"
                            onClick={() => setSelectedDate(date)}
                            aria-pressed={selected}
                            aria-current={isToday ? 'date' : undefined}
                            aria-label={`${formatLongDate(date)}${hasActivity ? ', has activity' : ''}`}
                            className={cn(
                                'relative flex min-h-9 min-w-0 flex-col items-center justify-center rounded-lg text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 sm:min-h-10 sm:text-sm lg:min-h-7',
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
                                className={cn(
                                    'absolute bottom-0.5 h-1 w-1 rounded-full lg:bottom-0.5',
                                    hasActivity
                                        ? selected
                                            ? 'bg-emerald-300 dark:bg-emerald-700'
                                            : 'bg-emerald-500 dark:bg-emerald-400'
                                        : 'bg-transparent',
                                )}
                                aria-hidden="true"
                            />
                        </button>
                    );
                })}
            </div>

            <p className="text-[11px] text-stone-500 dark:text-stone-400">
                Selected:{' '}
                <span className="font-medium text-stone-700 dark:text-stone-200">
                    {formatLongDate(selectedDate)}
                </span>
            </p>
        </div>
    );
}
