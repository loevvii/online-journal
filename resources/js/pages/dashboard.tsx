import { Head } from '@inertiajs/react';
import { useMemo } from 'react';
import { Calendar } from '@/components/calendar';
import { CurrentTime } from '@/components/current-time';
import { DashboardCard } from '@/components/dashboard-card';
import { HabitHeatmap } from '@/components/habit-heatmap';
import { HabitStatsWidget } from '@/components/habit-stats-widget';
import { QuickNoteWidget } from '@/components/quick-note-widget';
import { QuickTaskWidget } from '@/components/quick-task-widget';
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

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="flex min-w-0 flex-col gap-5">
                    <CurrentTime />

                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                        <DashboardCard
                            title="Quick note"
                            description="Capture a thought before it slips away."
                        >
                            <QuickNoteWidget />
                        </DashboardCard>

                        <DashboardCard
                            title="Quick task"
                            description="Add something to your to-do list."
                        >
                            <QuickTaskWidget todoLists={todoLists} />
                        </DashboardCard>
                    </div>

                    <DashboardCard
                        title="Recently created note"
                        description="Your newest note, ordered by creation date."
                    >
                        <RecentNoteWidget note={recentNote} />
                    </DashboardCard>
                </div>

                <aside
                    aria-label="Statistics and calendar"
                    className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto"
                >
                    <DashboardCard title="Calendar">
                        <Calendar />
                    </DashboardCard>

                    <DashboardCard title="To-do statistics">
                        <TodoStatsWidget stats={todoStats} />
                    </DashboardCard>

                    <DashboardCard title="Habit statistics">
                        <HabitStatsWidget summary={habitData.summary} />
                    </DashboardCard>
                </aside>

                <div className="min-w-0 lg:col-span-2">
                    <DashboardCard
                        title="Habit activity"
                        description="A year of consistency at a glance."
                    >
                        <HabitHeatmap
                            weeks={habitData.weeks}
                            weekdayLabels={habitData.weekdayLabels}
                        />
                    </DashboardCard>
                </div>
            </div>
        </AppLayout>
    );
}
