import { Head } from '@inertiajs/react';
import { useMemo } from 'react';
import { Calendar } from '@/components/calendar';
import { CurrentTime } from '@/components/current-time';
import { DashboardCard } from '@/components/dashboard-card';
import { HabitHeatmap } from '@/components/habit-heatmap';
import { HabitStatsWidget } from '@/components/habit-stats-widget';
import { QuickActionsPanel } from '@/components/quick-actions-panel';
import { RecentNoteWidget } from '@/components/recent-note-widget';
import { TodoStatsWidget } from '@/components/todo-stats-widget';
import AppLayout from '@/layouts/app-layout';
import { buildMockHabitHeatmap } from '@/lib/habits';
import type {
    RecentNote,
    TodoListOption,
    TodoStatsSummary,
} from '@/types/daybook';

type DashboardProps = {
    recentNote: RecentNote | null;
    todoStats: TodoStatsSummary;
    todoLists: TodoListOption[];
};

export default function Dashboard({
    recentNote,
    todoStats,
    todoLists,
}: DashboardProps) {
    const habitData = useMemo(() => buildMockHabitHeatmap(), []);

    return (
        <AppLayout>
            <Head title="Dashboard" />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="flex min-w-0 flex-col gap-4">
                    <CurrentTime />

                    <DashboardCard
                        title="Recently created note"
                        description="Your newest note, ordered by creation date."
                    >
                        <RecentNoteWidget note={recentNote} />
                    </DashboardCard>

                    <QuickActionsPanel todoLists={todoLists} />
                </div>

                <aside
                    aria-label="Statistics and calendar"
                    className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:overscroll-contain"
                >
                    <DashboardCard title="Calendar">
                        <Calendar />
                    </DashboardCard>

                    <DashboardCard title="To-do statistics">
                        <TodoStatsWidget stats={todoStats} />
                    </DashboardCard>

                    <DashboardCard title="Habit statistics">
                        <div className="flex flex-col gap-3">
                            <HabitStatsWidget summary={habitData.summary} />
                            <div className="border-t border-stone-100 pt-3 dark:border-stone-800">
                                <HabitHeatmap
                                    weeks={habitData.weeks}
                                    weekdayLabels={habitData.weekdayLabels}
                                />
                            </div>
                        </div>
                    </DashboardCard>
                </aside>
            </div>
        </AppLayout>
    );
}
