import { Head, router } from '@inertiajs/react';
import { Calendar } from '@/components/calendar';
import { CurrentTime } from '@/components/current-time';
import { DashboardCard } from '@/components/dashboard-card';
import { HabitHeatmap } from '@/components/habit-heatmap';
import { HabitStatsWidget } from '@/components/habit-stats-widget';
import { QuickActionsPanel } from '@/components/quick-actions-panel';
import { RecentNoteWidget } from '@/components/recent-note-widget';
import { TodoStatsWidget } from '@/components/todo-stats-widget';
import AppLayout from '@/layouts/app-layout';
import type { HabitHeatmapData } from '@/lib/habits';
import { dashboard } from '@/routes';
import type {
    CalendarMonthView,
    RecentNote,
    TodoListOption,
    TodoStatsSummary,
} from '@/types/daybook';

type DashboardProps = {
    recentNote: RecentNote | null;
    todoStats: TodoStatsSummary;
    todoLists: TodoListOption[];
    habitData: HabitHeatmapData;
    calendar: CalendarMonthView;
};

export default function Dashboard({
    recentNote,
    todoStats,
    todoLists,
    habitData,
    calendar,
}: DashboardProps) {
    function visitCalendar(query: { month?: string; date?: string }) {
        const params: Record<string, string> = {};

        if (query.month) {
            params.calendar_month = query.month;
        }

        if (query.date) {
            params.calendar_date = query.date;
        }

        router.get(dashboard().url, params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['calendar'],
        });
    }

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
                        <Calendar
                            compact
                            month={calendar.month}
                            selectedDate={calendar.selectedDate}
                            today={calendar.today}
                            activity={calendar.activity}
                            onMonthChange={(month) => visitCalendar({ month })}
                            onSelectDate={(date) =>
                                visitCalendar({
                                    month: calendar.month,
                                    date,
                                })
                            }
                            onToday={() =>
                                visitCalendar({
                                    month: calendar.today.slice(0, 7),
                                    date: calendar.today,
                                })
                            }
                        />
                    </DashboardCard>

                    <DashboardCard title="To-do statistics">
                        <TodoStatsWidget stats={todoStats} />
                    </DashboardCard>

                    <DashboardCard title="Habit statistics">
                        <div className="flex flex-col gap-3">
                            <HabitStatsWidget summary={habitData.summary} />
                            <div className="border-t border-stone-100 pt-3 dark:border-stone-800">
                                <HabitHeatmap weeks={habitData.weeks} />
                            </div>
                        </div>
                    </DashboardCard>
                </aside>
            </div>
        </AppLayout>
    );
}
