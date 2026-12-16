import { router, useForm } from '@inertiajs/react';
import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import {
    destroy as deleteTask,
    update as updateTask,
} from '@/actions/App/Http/Controllers/TodoTaskController';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Icon } from '@/components/icons';
import { Modal } from '@/components/modal';
import { formatDateKey, formatDateOnly, formatDateTime } from '@/lib/dates';
import {
    errorTextClassName,
    inputClassName,
    labelClassName,
    primaryButtonClassName,
    secondaryButtonClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import type { TaskPriority, TodoTask } from '@/types/daybook';

type TaskItemProps = {
    task: TodoTask;
};

const priorityLabels: Record<TaskPriority, string> = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
};

const priorityBadgeClasses: Record<TaskPriority, string> = {
    low: 'border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300',
    medium: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
    high: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300',
};

const taskIconButtonClassName =
    'inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 disabled:opacity-50 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100';

export function TaskItem({ task }: TaskItemProps) {
    const titleId = useId();
    const descriptionId = useId();
    const priorityId = useId();
    const dueDateId = useId();
    const titleErrorId = useId();

    const [toggling, setToggling] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, patch, processing, errors, clearErrors } = useForm({
        title: task.title,
        description: task.description ?? '',
        priority: task.priority,
        due_date: task.dueDate ?? '',
    });

    const todayKey = formatDateKey(new Date());
    const isOverdue =
        !task.isCompleted && task.dueDate !== null && task.dueDate < todayKey;

    function openEdit() {
        setData({
            title: task.title,
            description: task.description ?? '',
            priority: task.priority,
            due_date: task.dueDate ?? '',
        });
        clearErrors();
        setEditOpen(true);
    }

    function handleToggle() {
        router.patch(
            updateTask.url(task.id),
            { is_completed: !task.isCompleted },
            {
                preserveScroll: true,
                preserveState: true,
                onStart: () => setToggling(true),
                onFinish: () => setToggling(false),
            },
        );
    }

    function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        patch(updateTask.url(task.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setEditOpen(false),
        });
    }

    function handleDelete() {
        setDeleting(true);

        router.delete(deleteTask.url(task.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setDeleteOpen(false),
            onFinish: () => setDeleting(false),
        });
    }

    return (
        <li className="flex min-w-0 items-start gap-2 rounded-xl border border-stone-200 bg-white p-3 sm:gap-3 sm:p-4 dark:border-stone-800 dark:bg-stone-900">
            <button
                type="button"
                role="checkbox"
                aria-checked={task.isCompleted}
                aria-label={
                    task.isCompleted
                        ? `Mark "${task.title}" as incomplete`
                        : `Mark "${task.title}" as completed`
                }
                disabled={toggling}
                onClick={handleToggle}
                className="flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 disabled:opacity-60"
            >
                <span
                    className={cn(
                        'flex size-5 items-center justify-center rounded border transition-colors',
                        task.isCompleted
                            ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-emerald-950'
                            : 'border-stone-300 bg-white dark:border-stone-600 dark:bg-stone-950',
                    )}
                >
                    {task.isCompleted && (
                        <Icon name="check" className="size-3.5" />
                    )}
                </span>
            </button>

            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <p
                        className={cn(
                            'min-w-0 text-sm font-medium break-words',
                            task.isCompleted
                                ? 'text-stone-400 line-through dark:text-stone-500'
                                : 'text-stone-900 dark:text-stone-100',
                        )}
                    >
                        {task.title}
                    </p>
                    <div className="flex shrink-0 items-center gap-0.5">
                        <button
                            type="button"
                            onClick={openEdit}
                            aria-label={`Edit ${task.title}`}
                            className={taskIconButtonClassName}
                        >
                            <Icon name="edit" className="size-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setDeleteOpen(true)}
                            aria-label={`Delete ${task.title}`}
                            className={cn(
                                taskIconButtonClassName,
                                'hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-300',
                            )}
                        >
                            <Icon name="trash" className="size-4" />
                        </button>
                    </div>
                </div>

                {task.description && (
                    <p
                        className={cn(
                            'text-xs leading-5 whitespace-pre-wrap',
                            task.isCompleted
                                ? 'text-stone-400 dark:text-stone-500'
                                : 'text-stone-600 dark:text-stone-400',
                        )}
                    >
                        {task.description}
                    </p>
                )}

                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                        className={cn(
                            'inline-flex items-center rounded-full border px-2 py-0.5 font-medium',
                            priorityBadgeClasses[task.priority],
                        )}
                    >
                        {priorityLabels[task.priority]} priority
                    </span>
                    {task.dueDate && (
                        <span
                            className={cn(
                                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium',
                                isOverdue
                                    ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
                                    : 'border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300',
                            )}
                        >
                            <Icon name="calendar" className="size-3" />
                            {isOverdue ? 'Overdue · ' : 'Due '}
                            {formatDateOnly(task.dueDate)}
                        </span>
                    )}
                    {task.isCompleted && task.completedAt && (
                        <span className="text-stone-400 dark:text-stone-500">
                            Completed {formatDateTime(task.completedAt)}
                        </span>
                    )}
                </div>
            </div>

            <Modal
                open={editOpen}
                onClose={() => {
                    if (!processing) {
                        setEditOpen(false);
                    }
                }}
                title="Edit task"
            >
                <form
                    onSubmit={handleEditSubmit}
                    className="flex flex-col gap-4"
                >
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={titleId} className={labelClassName}>
                            Task
                        </label>
                        <input
                            id={titleId}
                            name="title"
                            type="text"
                            value={data.title}
                            onChange={(event) =>
                                setData('title', event.target.value)
                            }
                            aria-invalid={Boolean(errors.title)}
                            aria-describedby={
                                errors.title ? titleErrorId : undefined
                            }
                            className={inputClassName}
                        />
                        {errors.title && (
                            <p
                                id={titleErrorId}
                                role="alert"
                                className={errorTextClassName}
                            >
                                {errors.title}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor={descriptionId}
                            className={labelClassName}
                        >
                            Description{' '}
                            <span className="font-normal text-stone-400 dark:text-stone-500">
                                (optional)
                            </span>
                        </label>
                        <textarea
                            id={descriptionId}
                            name="description"
                            rows={3}
                            value={data.description}
                            onChange={(event) =>
                                setData('description', event.target.value)
                            }
                            className={cn(
                                inputClassName,
                                'min-h-20 resize-y leading-6',
                            )}
                        />
                        {errors.description && (
                            <p role="alert" className={errorTextClassName}>
                                {errors.description}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor={priorityId}
                                className={labelClassName}
                            >
                                Priority
                            </label>
                            <select
                                id={priorityId}
                                name="priority"
                                value={data.priority}
                                onChange={(event) =>
                                    setData(
                                        'priority',
                                        event.target.value as TaskPriority,
                                    )
                                }
                                className={inputClassName}
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                            {errors.priority && (
                                <p role="alert" className={errorTextClassName}>
                                    {errors.priority}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor={dueDateId}
                                className={labelClassName}
                            >
                                Due date{' '}
                                <span className="font-normal text-stone-400 dark:text-stone-500">
                                    (optional)
                                </span>
                            </label>
                            <input
                                id={dueDateId}
                                name="due_date"
                                type="date"
                                value={data.due_date}
                                onChange={(event) =>
                                    setData('due_date', event.target.value)
                                }
                                className={inputClassName}
                            />
                            {errors.due_date && (
                                <p role="alert" className={errorTextClassName}>
                                    {errors.due_date}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() => setEditOpen(false)}
                            disabled={processing}
                            className={secondaryButtonClassName}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className={primaryButtonClassName}
                        >
                            {processing ? 'Saving…' : 'Save changes'}
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                open={deleteOpen}
                title="Delete task"
                description={`Delete "${task.title}"? This cannot be undone.`}
                processing={deleting}
                onConfirm={handleDelete}
                onClose={() => {
                    if (!deleting) {
                        setDeleteOpen(false);
                    }
                }}
            />
        </li>
    );
}
