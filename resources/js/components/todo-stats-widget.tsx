import { StatCard } from '@/components/stat-card';
import type { TodoStatsSummary } from '@/types/daybook';

type TodoStatsWidgetProps = {
    stats: TodoStatsSummary;
};

export function TodoStatsWidget({ stats }: TodoStatsWidgetProps) {
    return (
        <div className="flex flex-1 flex-col gap-3">
            <div className="grid grid-cols-2 gap-2">
                <StatCard label="Total" value={stats.total} />
                <StatCard label="Completed" value={stats.completed} />
                <StatCard label="Pending" value={stats.pending} />
                <StatCard label="Overdue" value={stats.overdue} />
            </div>

            <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-stone-600 dark:text-stone-400">
                        Completion
                    </span>
                    <span className="font-semibold text-stone-900 dark:text-stone-100">
                        {stats.completionRate}%
                    </span>
                </div>
                <div
                    className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"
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
