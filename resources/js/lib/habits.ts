import { addDays, formatDateKey, startOfDay } from '@/lib/dates';
import type { HabitSummary } from '@/types/daybook';

export type HabitLevel = 0 | 1 | 2 | 3 | 4 | 5;

export type HabitHeatmapDay = {
    date: Date;
    key: string;
    count: number;
    level: HabitLevel;
};

export type HabitHeatmapWeek = {
    days: HabitHeatmapDay[];
};

export type HabitHeatmapData = {
    weeks: HabitHeatmapWeek[];
    summary: HabitSummary;
    weekdayLabels: string[];
};

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function levelForCount(count: number): HabitLevel {
    if (count <= 0) {
        return 0;
    }

    if (count === 1) {
        return 1;
    }

    if (count === 2) {
        return 2;
    }

    if (count === 3) {
        return 3;
    }

    if (count === 4) {
        return 4;
    }

    return 5;
}

function mockCompletionCount(date: Date): number {
    const hash =
        (date.getFullYear() * 372 +
            (date.getMonth() + 1) * 31 +
            date.getDate() * 17) %
        23;

    if (hash < 6) {
        return 0;
    }

    if (hash < 10) {
        return 1;
    }

    if (hash < 14) {
        return 2;
    }

    if (hash < 18) {
        return 3;
    }

    if (hash < 21) {
        return 4;
    }

    return 5;
}

/**
 * Builds a deterministic 53-week placeholder heatmap ending in the current week.
 */
export function buildMockHabitHeatmap(
    referenceDate: Date = new Date(),
): HabitHeatmapData {
    const today = startOfDay(referenceDate);
    const weekdayIndex = (today.getDay() + 6) % 7;
    const currentWeekMonday = addDays(today, -weekdayIndex);
    const firstWeekMonday = addDays(currentWeekMonday, -52 * 7);

    const weeks: HabitHeatmapWeek[] = [];
    const counts = new Map<string, number>();
    let totalCompletions = 0;
    let longestStreak = 0;
    let runningStreak = 0;

    for (let weekIndex = 0; weekIndex < 53; weekIndex += 1) {
        const days: HabitHeatmapDay[] = [];

        for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
            const date = addDays(firstWeekMonday, weekIndex * 7 + dayIndex);

            if (date.getTime() > today.getTime()) {
                continue;
            }

            const count = mockCompletionCount(date);
            const key = formatDateKey(date);
            counts.set(key, count);
            totalCompletions += count;

            if (count > 0) {
                runningStreak += 1;
                longestStreak = Math.max(longestStreak, runningStreak);
            } else {
                runningStreak = 0;
            }

            days.push({
                date,
                key,
                count,
                level: levelForCount(count),
            });
        }

        weeks.push({ days });
    }

    let currentStreak = 0;

    for (let offset = 0; offset < 400; offset += 1) {
        const date = addDays(today, -offset);
        const count = counts.get(formatDateKey(date)) ?? 0;

        if (count === 0) {
            break;
        }

        currentStreak += 1;
    }

    const trackedDays = counts.size;
    const completedDays = Array.from(counts.values()).filter(
        (count) => count > 0,
    ).length;
    const completionRate =
        trackedDays === 0 ? 0 : Math.round((completedDays / trackedDays) * 100);

    return {
        weeks,
        summary: {
            totalCompletions,
            completionRate,
            currentStreak,
            longestStreak,
        },
        weekdayLabels: WEEKDAY_LABELS,
    };
}
