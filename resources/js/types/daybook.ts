export type NoteCategory = {
    id: number;
    name: string;
};

export type NoteSort =
    | 'created_desc'
    | 'created_asc'
    | 'updated_desc'
    | 'updated_asc';

export type NoteRecord = {
    id: number;
    title: string;
    content: string;
    preview: string;
    isPinned: boolean;
    category: NoteCategory | null;
    createdAt: string | null;
    updatedAt: string | null;
};

export type RecentNote = Pick<
    NoteRecord,
    'id' | 'title' | 'preview' | 'createdAt'
>;

export type NoteFilters = {
    search: string;
    category: number | null;
    sort: NoteSort;
};

export type TaskPriority = 'low' | 'medium' | 'high';

export type TodoStatsSummary = {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
    completionRate: number;
};

export type TodoListSummary = {
    id: number;
    name: string;
    description: string | null;
    tasksCount: number;
    pendingCount: number;
    createdAt: string | null;
    updatedAt: string | null;
};

export type TodoTask = {
    id: number;
    todoListId: number;
    title: string;
    description: string | null;
    priority: TaskPriority;
    dueDate: string | null;
    isCompleted: boolean;
    completedAt: string | null;
    createdAt: string | null;
    updatedAt: string | null;
};

export type TodoListDetail = TodoListSummary & {
    tasks: TodoTask[];
};

export type TodoStatusFilter = 'all' | 'pending' | 'completed';
export type TodoSort = 'created' | 'priority' | 'due_date';

export type TodoFilters = {
    list: number | null;
    status: TodoStatusFilter;
    sort: TodoSort;
};

export type TodoListOption = {
    id: number;
    name: string;
};

export type HabitSummary = {
    totalCompletions: number;
    completionRate: number;
    currentStreak: number;
    bestStreak: number;
};

export type HabitRecord = {
    id: number;
    name: string;
    description: string | null;
    color: string;
    scheduledWeekdays: number[];
    isActive: boolean;
    createdAt: string | null;
    updatedAt: string | null;
    isScheduledOnDate: boolean;
    isCompletedOnDate: boolean;
    completionsCount: number;
    recentCompletions: string[];
};

export type CalendarActivity = {
    notes: number;
    tasks: number;
    habits: number;
};

export type CalendarMonthView = {
    month: string;
    selectedDate: string;
    today: string;
    activity: Record<string, CalendarActivity>;
};

export type CalendarAgendaNote = {
    id: number;
    title: string;
    category: string | null;
    createdAt: string | null;
};

export type CalendarAgendaTask = {
    id: number;
    title: string;
    priority: TaskPriority;
    isCompleted: boolean;
    todoListId: number;
    listName: string | null;
};

export type CalendarAgendaHabit = {
    id: number;
    name: string;
    color: string;
    scheduled: boolean;
    completed: boolean;
};

export type CalendarAgenda = {
    date: string;
    notes: CalendarAgendaNote[];
    tasks: CalendarAgendaTask[];
    habits: CalendarAgendaHabit[];
};

export type DrawingTool = 'pen' | 'eraser';

export type DrawingPoint = [number, number];

export type DrawingStroke = {
    tool: DrawingTool;
    color: string;
    size: number;
    points: DrawingPoint[];
};

export type DrawingRecord = {
    id: number;
    title: string;
    strokes: DrawingStroke[];
    strokesCount: number;
    createdAt: string | null;
    updatedAt: string | null;
};
