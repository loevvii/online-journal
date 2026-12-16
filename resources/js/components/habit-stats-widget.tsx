import type { HabitSummary } from '@/types/daybook';

type HabitStatsWidgetProps = {
    summary: HabitSummary;
};

export function HabitStatsWidget({ summary }: HabitStatsWidgetProps) {
    const metrics = [
        { label: 'Completions', value: summary.totalCompletions },
        { label: 'Rate', value: `${summary.completionRate}%` },
        {
            label: 'Current streak',
            value: `${summary.currentStreak} ${summary.currentStreak === 1 ? 'day' : 'days'}`,
        },
        {
            label: 'Longest streak',
            value: `${summary.longestStreak} ${summary.longestStreak === 1 ? 'day' : 'days'}`,
        },
    ];

    return (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
            {metrics.map((metric) => (
                <div
                    key={metric.label}
                    className="flex min-w-0 items-baseline justify-between gap-2"
                >
                    <dt className="truncate text-[11px] text-stone-500 dark:text-stone-400">
                        {metric.label}
                    </dt>
                    <dd className="text-xs font-semibold whitespace-nowrap text-stone-900 dark:text-stone-100">
                        {metric.value}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
