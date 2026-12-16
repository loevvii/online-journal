import { StatCard } from '@/components/stat-card';
import type { HabitSummary } from '@/types/daybook';

type HabitStatsWidgetProps = {
    summary: HabitSummary;
};

export function HabitStatsWidget({ summary }: HabitStatsWidgetProps) {
    return (
        <div className="grid grid-cols-2 gap-2">
            <StatCard
                label="Total completions"
                value={summary.totalCompletions}
            />
            <StatCard
                label="Completion rate"
                value={`${summary.completionRate}%`}
            />
            <StatCard
                label="Current streak"
                value={`${summary.currentStreak} ${summary.currentStreak === 1 ? 'day' : 'days'}`}
            />
            <StatCard
                label="Longest streak"
                value={`${summary.longestStreak} ${summary.longestStreak === 1 ? 'day' : 'days'}`}
            />
        </div>
    );
}
