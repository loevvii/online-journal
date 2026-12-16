import type { TodoStatsSummary } from '@/types/daybook';

type TodoStatsWidgetProps = {
    stats: TodoStatsSummary;
};

const metrics = [
    { key: 'total', label: 'Total' },
    { key: 'completed', label: 'Done' },
    { key: 'pending', label: 'Pending' },
    { key: 'overdue', label: 'Overdue' },
] as const;

export function TodoStatsWidget({ stats }: TodoStatsWidgetProps) {
    return (
        <div className="flex flex-1 flex-col gap-2.5">
            <div className="grid grid-cols-4 gap-1.5">
                {metrics.map((metric) => (
                    <div
                        key={metric.key}
                        className="flex min-w-0 flex-col gap-0.5 rounded-lg border border-stone-200 bg-stone-50/70 px-2 py-1.5 dark:border-stone-800 dark:bg-stone-950/50"
                    >
                        <span className="text-[10px] leading-3 font-medium text-stone-500 dark:text-stone-400">
                            {metric.label}
                        </span>
                        <span className="text-base leading-6 font-semibold tracking-tight text-stone-900 dark:text-stone-50">
                            {stats[metric.key]}
                        </span>
                    </div>
                ))}
            </div>

            <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-stone-600 dark:text-stone-400">
                        Completion
                    </span>
                    <span className="font-semibold text-stone-900 dark:text-stone-100">
                        {stats.completionRate}%
                    </span>
                </div>
                <div
                    className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"
                    role="progressbar"
                    aria-label="Task completion rate"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={stats.completionRate}
                >
                    <div
                        className="h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-400"
                        style={{ width: `${stats.completionRate}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
