import { useState } from 'react';
import type { HabitHeatmapWeek, HabitLevel } from '@/lib/habits';
import { HEATMAP_WEEKDAY_LABELS } from '@/lib/habits';
import { formatMonthShort, formatShortDate, parseDateKey } from '@/lib/dates';
import { cn } from '@/lib/utils';

const CELL_SIZE = 16;
const CELL_GAP = 3;
const WEEK_STEP = CELL_SIZE + CELL_GAP;

const levelClasses: Record<HabitLevel, string> = {
    0: 'bg-stone-100 dark:bg-stone-800',
    1: 'bg-emerald-100 dark:bg-emerald-950',
    2: 'bg-emerald-200 dark:bg-emerald-900',
    3: 'bg-emerald-400 dark:bg-emerald-700',
    4: 'bg-emerald-600 dark:bg-emerald-500',
    5: 'bg-emerald-800 dark:bg-emerald-300',
};

type HabitHeatmapProps = {
    weeks: HabitHeatmapWeek[];
    weekdayLabels?: string[];
    selectedDate?: string | null;
    onSelectDate?: (date: string) => void;
};

export function HabitHeatmap({
    weeks,
    weekdayLabels = HEATMAP_WEEKDAY_LABELS,
    selectedDate = null,
    onSelectDate,
}: HabitHeatmapProps) {
    const [internalSelectedKey, setInternalSelectedKey] = useState<
        string | null
    >(null);
    const selectedKey = selectedDate ?? internalSelectedKey;

    const allDays = weeks
        .flatMap((week) => week.days)
        .filter((day) => day !== null);
    const selectedDay = selectedKey
        ? (allDays.find((day) => day.key === selectedKey) ?? null)
        : null;
    const totalWidth = weeks.length * WEEK_STEP - CELL_GAP;

    const monthLabels = weeks.flatMap((week, weekIndex) => {
        const firstOfMonth = week.days.find(
            (day) => day !== null && parseDateKey(day.key).getDate() === 1,
        );

        if (firstOfMonth) {
            return [
                {
                    weekIndex,
                    label: formatMonthShort(parseDateKey(firstOfMonth.key)),
                },
            ];
        }

        const firstDay = week.days.find((day) => day !== null);

        if (weekIndex === 0 && firstDay) {
            return [
                {
                    weekIndex,
                    label: formatMonthShort(parseDateKey(firstDay.key)),
                },
            ];
        }

        return [];
    });

    function selectDay(key: string) {
        if (onSelectDate) {
            onSelectDate(key);

            return;
        }

        setInternalSelectedKey((current) => (current === key ? null : key));
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="flex gap-2">
                <div className="flex shrink-0 flex-col gap-[3px] pt-5">
                    {weekdayLabels.map((label) => (
                        <span
                            key={label}
                            className="flex h-4 items-center text-[10px] leading-none text-stone-400 dark:text-stone-500"
                            aria-hidden="true"
                        >
                            {label}
                        </span>
                    ))}
                </div>

                <div className="min-w-0 flex-1 overflow-x-auto pb-1">
                    <div className="min-w-max">
                        <div
                            className="relative mb-1 h-4"
                            style={{ width: `${totalWidth}px` }}
                        >
                            {monthLabels.map(({ weekIndex, label }) => (
                                <span
                                    key={`${weekIndex}-${label}`}
                                    className="absolute top-0 text-[10px] leading-none text-stone-500 dark:text-stone-400"
                                    style={{
                                        left: `${weekIndex * WEEK_STEP}px`,
                                    }}
                                >
                                    {label}
                                </span>
                            ))}
                        </div>

                        <div className="flex gap-[3px]">
                            {weeks.map((week, weekIndex) => (
                                <div
                                    key={weekIndex}
                                    className="flex flex-col gap-[3px]"
                                >
                                    {Array.from(
                                        { length: 7 },
                                        (_, dayIndex) => {
                                            const day = week.days[dayIndex];

                                            if (!day) {
                                                return (
                                                    <span
                                                        key={`${weekIndex}-${dayIndex}`}
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                );
                                            }

                                            const isSelected =
                                                selectedKey === day.key;
                                            const dateLabel = formatShortDate(
                                                parseDateKey(day.key),
                                            );
                                            const label = day.isFuture
                                                ? `${dateLabel}, upcoming`
                                                : day.scheduled === 0
                                                  ? `${dateLabel}, no habits scheduled`
                                                  : `${dateLabel}, ${day.completed} of ${day.scheduled} habits completed`;

                                            return (
                                                <button
                                                    key={day.key}
                                                    type="button"
                                                    title={label}
                                                    aria-label={label}
                                                    aria-pressed={isSelected}
                                                    disabled={day.isFuture}
                                                    onClick={() =>
                                                        selectDay(day.key)
                                                    }
                                                    className={cn(
                                                        'size-4 rounded-[3px] transition-transform focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600',
                                                        levelClasses[day.level],
                                                        !day.isFuture &&
                                                            'hover:scale-110',
                                                        day.isFuture &&
                                                            'cursor-default opacity-40',
                                                        isSelected &&
                                                            'ring-2 ring-stone-900 ring-offset-1 dark:ring-stone-100 dark:ring-offset-stone-900',
                                                    )}
                                                />
                                            );
                                        },
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] text-stone-500 dark:text-stone-400">
                <p aria-live="polite" className="min-h-4">
                    {selectedDay
                        ? selectedDay.scheduled === 0
                            ? `${formatShortDate(parseDateKey(selectedDay.key))} · no habits scheduled`
                            : `${formatShortDate(parseDateKey(selectedDay.key))} · ${selectedDay.completed}/${selectedDay.scheduled} completed`
                        : 'Hover or tap a day'}
                </p>
                <div className="flex items-center gap-1">
                    <span>Less</span>
                    {([0, 1, 2, 3, 4, 5] as HabitLevel[]).map((level) => (
                        <span
                            key={level}
                            className={cn(
                                'size-2.5 rounded-[2px]',
                                levelClasses[level],
                            )}
                            aria-hidden="true"
                        />
                    ))}
                    <span>More</span>
                </div>
            </div>
        </div>
    );
}
