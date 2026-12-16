import type { HabitSummary } from '@/types/daybook';

export type HabitLevel = 0 | 1 | 2 | 3 | 4 | 5;

export type HabitHeatmapDay = {
    key: string;
    scheduled: number;
    completed: number;
    level: HabitLevel;
    isFuture: boolean;
};

export type HabitHeatmapWeek = {
    days: (HabitHeatmapDay | null)[];
};

export type HabitHeatmapData = {
    year: number;
    weeks: HabitHeatmapWeek[];
    summary: HabitSummary;
};

export const HEATMAP_WEEKDAY_LABELS = [
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
    'Sun',
];

export const HABIT_WEEKDAY_OPTIONS: { value: number; label: string }[] = [
    { value: 0, label: 'Sun' },
    { value: 1, label: 'Mon' },
    { value: 2, label: 'Tue' },
    { value: 3, label: 'Wed' },
    { value: 4, label: 'Thu' },
    { value: 5, label: 'Fri' },
    { value: 6, label: 'Sat' },
];

export const HABIT_COLORS = [
    '#10b981',
    '#0ea5e9',
    '#8b5cf6',
    '#f59e0b',
    '#f43f5e',
    '#14b8a6',
    '#6366f1',
    '#f97316',
];
