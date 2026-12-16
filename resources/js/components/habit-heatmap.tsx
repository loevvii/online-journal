import { useState } from 'react';
import type { HabitHeatmapWeek, HabitLevel } from '@/lib/habits';
import { formatLongDate, formatMonthShort, formatShortDate } from '@/lib/dates';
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
    weekdayLabels: string[];
};

export function HabitHeatmap({ weeks, weekdayLabels }: HabitHeatmapProps) {
    const [selectedKey, setSelectedKey] = useState<string | null>(null);

    const allDays = weeks.flatMap((week) => week.days);
    const selectedDay = selectedKey
        ? (allDays.find((day) => day.key === selectedKey) ?? null)
        : null;
    const totalWidth = weeks.length * WEEK_STEP - CELL_GAP;

    const monthLabels = weeks.flatMap((week, weekIndex) => {
        const firstOfMonth = week.days.find((day) => day.date.getDate() === 1);

        if (firstOfMonth) {
            return [
                {
                    weekIndex,
                    label: formatMonthShort(firstOfMonth.date),
                },
            ];
        }

        const firstDay = week.days[0];

        if (weekIndex === 0 && firstDay) {
            return [
                {
                    weekIndex,
                    label: formatMonthShort(firstDay.date),
                },
            ];
        }

        return [];
    });

    return (
        <div className="flex flex-col gap-3">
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
                                            const label = `${formatShortDate(day.date)}, ${day.count} ${day.count === 1 ? 'completion' : 'completions'}`;

                                            return (
                                                <button
                                                    key={day.key}
                                                    type="button"
                                                    title={label}
                                                    aria-label={label}
                                                    aria-pressed={isSelected}
                                                    onClick={() =>
                                                        setSelectedKey(
                                                            isSelected
                                                                ? null
                                                                : day.key,
                                                        )
                                                    }
                                                    className={cn(
                                                        'size-4 rounded-[3px] transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600',
                                                        levelClasses[day.level],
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

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                <p aria-live="polite" className="min-h-4">
                    {selectedDay
                        ? `${formatLongDate(selectedDay.date)}: ${selectedDay.count} ${selectedDay.count === 1 ? 'completion' : 'completions'}`
                        : 'Hover or tap a day to view activity.'}
                </p>
                <div className="flex items-center gap-1.5">
                    <span>Less</span>
                    {([0, 1, 2, 3, 4, 5] as HabitLevel[]).map((level) => (
                        <span
                            key={level}
                            className={cn(
                                'size-3 rounded-[2px]',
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
