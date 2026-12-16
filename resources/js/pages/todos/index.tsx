import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { index as todosIndex } from '@/actions/App/Http/Controllers/TodoController';
import { destroy as deleteList } from '@/actions/App/Http/Controllers/TodoListController';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icons';
import { PageHeader } from '@/components/page-header';
import { TaskCreateForm } from '@/components/todos/task-create-form';
import { TaskItem } from '@/components/todos/task-item';
import {
    NewListDialog,
    RenameListDialog,
} from '@/components/todos/list-dialogs';
import AppLayout from '@/layouts/app-layout';
import {
    iconButtonClassName,
    inputClassName,
    primaryButtonClassName,
    secondaryButtonClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import type {
    TodoFilters,
    TodoListDetail,
    TodoListSummary,
    TodoSort,
    TodoStatusFilter,
} from '@/types/daybook';

type TodosIndexProps = {
    lists: TodoListSummary[];
    selectedList: TodoListDetail | null;
    filters: TodoFilters;
};

const statusOptions: { value: TodoStatusFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Completed' },
];

export default function TodosIndex({
    lists,
    selectedList,
    filters,
}: TodosIndexProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [newListOpen, setNewListOpen] = useState(false);
    const [renameOpen, setRenameOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deletingList, setDeletingList] = useState(false);

    function navigateFilters(overrides: Partial<TodoFilters> = {}) {
        const next: TodoFilters = { ...filters, ...overrides };
        const query: Record<string, string> = {
            status: next.status,
            sort: next.sort,
        };

        if (next.list !== null) {
            query.list = String(next.list);
        }

        router.get(todosIndex.url(), query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => {
                setIsLoading(true);
                setLoadError(null);
            },
            onFinish: () => setIsLoading(false),
            onNetworkError: () => {
                setLoadError(
                    'Unable to load your tasks. Check your connection and try again.',
                );
            },
            onHttpException: () => {
                setLoadError('Something went wrong while loading tasks.');
            },
        });
    }

    function handleDeleteList() {
        if (!selectedList) {
            return;
        }

        setDeletingList(true);

        router.delete(deleteList.url(selectedList.id), {
            preserveScroll: true,
            onSuccess: () => setDeleteOpen(false),
            onFinish: () => setDeletingList(false),
        });
    }

    const emptyTasksCopy =
        filters.status === 'pending'
            ? {
                  title: 'No pending tasks',
                  description:
                      'Everything in this list is completed, or you can add a new task above.',
              }
            : filters.status === 'completed'
              ? {
                    title: 'No completed tasks yet',
                    description:
                        'Completed tasks will appear here once you check some off.',
                }
              : {
                    title: 'No tasks yet',
                    description:
                        'Add your first task using the form above to get started.',
                };

    return (
        <AppLayout>
            <Head title="To-do Lists" />

            <div className="flex flex-col gap-6">
                <PageHeader
                    title="To-do Lists"
                    description="Plan your tasks, set priorities and due dates, and keep track of what is next."
                    action={
                        <button
                            type="button"
                            onClick={() => setNewListOpen(true)}
                            className={primaryButtonClassName}
                        >
                            <Icon name="plus" className="size-4" />
                            <span>New list</span>
                        </button>
                    }
                />

                {loadError && (
                    <div
                        role="alert"
                        className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                    >
                        <p>{loadError}</p>
                        <button
                            type="button"
                            onClick={() =>
                                navigateFilters({ list: filters.list })
                            }
                            className={secondaryButtonClassName}
                        >
                            Try again
                        </button>
                    </div>
                )}

                {lists.length === 0 ? (
                    <EmptyState
                        icon="tasks"
                        title="No lists yet"
                        description="Create your first list to start organizing tasks."
                        action={
                            <button
                                type="button"
                                onClick={() => setNewListOpen(true)}
                                className={primaryButtonClassName}
                            >
                                <Icon name="plus" className="size-4" />
                                <span>Create list</span>
                            </button>
                        }
                    />
                ) : (
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
                        <aside
                            aria-label="Task lists"
                            className="min-w-0 rounded-xl border border-stone-200 bg-white p-3 lg:sticky lg:top-6 dark:border-stone-800 dark:bg-stone-900"
                        >
                            <div className="mb-2 flex items-center justify-between gap-2 px-1">
                                <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                    Lists
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setNewListOpen(true)}
                                    aria-label="New list"
                                    className={cn(
                                        iconButtonClassName,
                                        'min-h-9 min-w-9',
                                    )}
                                >
                                    <Icon name="plus" className="size-4" />
                                </button>
                            </div>

                            <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                                {lists.map((list) => {
                                    const active = selectedList?.id === list.id;

                                    return (
                                        <li
                                            key={list.id}
                                            className="shrink-0 lg:shrink"
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    navigateFilters({
                                                        list: list.id,
                                                    })
                                                }
                                                aria-current={
                                                    active ? 'true' : undefined
                                                }
                                                className={cn(
                                                    'flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500',
                                                    active
                                                        ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                                                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100',
                                                )}
                                            >
                                                <span className="max-w-[10rem] truncate lg:max-w-none">
                                                    {list.name}
                                                </span>
                                                <span
                                                    className={cn(
                                                        'rounded-full px-1.5 py-0.5 text-[11px] font-semibold',
                                                        active
                                                            ? 'bg-white/20 text-white dark:bg-stone-900/10 dark:text-stone-900'
                                                            : 'bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400',
                                                    )}
                                                >
                                                    {list.pendingCount}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </aside>

                        <div className="flex min-w-0 flex-col gap-5">
                            {selectedList ? (
                                <>
                                    <section className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h2 className="text-lg font-semibold tracking-tight break-words text-stone-900 dark:text-stone-100">
                                                    {selectedList.name}
                                                </h2>
                                                {selectedList.description && (
                                                    <p className="mt-1 text-sm leading-6 text-stone-600 dark:text-stone-400">
                                                        {
                                                            selectedList.description
                                                        }
                                                    </p>
                                                )}
                                                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                                                    {selectedList.pendingCount}{' '}
                                                    pending ·{' '}
                                                    {selectedList.tasksCount}{' '}
                                                    total
                                                </p>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setRenameOpen(true)
                                                    }
                                                    className={
                                                        secondaryButtonClassName
                                                    }
                                                >
                                                    <Icon
                                                        name="edit"
                                                        className="size-4"
                                                    />
                                                    <span>Rename</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setDeleteOpen(true)
                                                    }
                                                    className={cn(
                                                        secondaryButtonClassName,
                                                        'text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/40 dark:hover:text-red-300',
                                                    )}
                                                >
                                                    <Icon
                                                        name="trash"
                                                        className="size-4"
                                                    />
                                                    <span>Delete</span>
                                                </button>
                                            </div>
                                        </div>

                                        <TaskCreateForm
                                            key={selectedList.id}
                                            todoListId={selectedList.id}
                                        />
                                    </section>

                                    <section className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900">
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div
                                                className="flex flex-wrap items-center gap-1.5"
                                                role="group"
                                                aria-label="Filter tasks"
                                            >
                                                {statusOptions.map((status) => {
                                                    const active =
                                                        filters.status ===
                                                        status.value;

                                                    return (
                                                        <button
                                                            key={status.value}
                                                            type="button"
                                                            onClick={() =>
                                                                navigateFilters(
                                                                    {
                                                                        status: status.value,
                                                                    },
                                                                )
                                                            }
                                                            aria-pressed={
                                                                active
                                                            }
                                                            className={cn(
                                                                'min-h-9 rounded-lg px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500',
                                                                active
                                                                    ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                                                                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100',
                                                            )}
                                                        >
                                                            {status.label}
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <label
                                                    htmlFor="task-sort"
                                                    className="text-xs font-medium text-stone-500 dark:text-stone-400"
                                                >
                                                    Sort
                                                </label>
                                                <select
                                                    id="task-sort"
                                                    value={filters.sort}
                                                    onChange={(event) =>
                                                        navigateFilters({
                                                            sort: event.target
                                                                .value as TodoSort,
                                                        })
                                                    }
                                                    className={cn(
                                                        inputClassName,
                                                        'min-h-9 w-auto py-1.5',
                                                    )}
                                                >
                                                    <option value="created">
                                                        Newest
                                                    </option>
                                                    <option value="priority">
                                                        Priority
                                                    </option>
                                                    <option value="due_date">
                                                        Due date
                                                    </option>
                                                </select>
                                            </div>
                                        </div>

                                        {isLoading ? (
                                            <div
                                                className="flex flex-col gap-3"
                                                aria-busy="true"
                                                aria-label="Loading tasks"
                                            >
                                                {Array.from({ length: 3 }).map(
                                                    (_, index) => (
                                                        <div
                                                            key={index}
                                                            className="h-20 animate-pulse rounded-xl border border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-950/50"
                                                        />
                                                    ),
                                                )}
                                            </div>
                                        ) : selectedList.tasks.length === 0 ? (
                                            <EmptyState
                                                icon="tasks"
                                                title={emptyTasksCopy.title}
                                                description={
                                                    emptyTasksCopy.description
                                                }
                                            />
                                        ) : (
                                            <ul className="flex flex-col gap-3">
                                                {selectedList.tasks.map(
                                                    (task) => (
                                                        <TaskItem
                                                            key={task.id}
                                                            task={task}
                                                        />
                                                    ),
                                                )}
                                            </ul>
                                        )}
                                    </section>
                                </>
                            ) : (
                                <EmptyState
                                    icon="tasks"
                                    title="Select a list"
                                    description="Choose a list to view its tasks, or create a new list."
                                />
                            )}
                        </div>
                    </div>
                )}
            </div>

            {newListOpen && (
                <NewListDialog onClose={() => setNewListOpen(false)} />
            )}
            {renameOpen && selectedList && (
                <RenameListDialog
                    list={selectedList}
                    onClose={() => setRenameOpen(false)}
                />
            )}
            {selectedList && (
                <ConfirmDialog
                    open={deleteOpen}
                    title="Delete list"
                    description={`Delete "${selectedList.name}" and all of its tasks? This cannot be undone.`}
                    processing={deletingList}
                    onConfirm={handleDeleteList}
                    onClose={() => {
                        if (!deletingList) {
                            setDeleteOpen(false);
                        }
                    }}
                />
            )}
        </AppLayout>
    );
}
