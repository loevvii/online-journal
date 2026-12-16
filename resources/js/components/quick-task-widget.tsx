import { useForm } from '@inertiajs/react';
import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { store as storeTask } from '@/actions/App/Http/Controllers/TodoTaskController';
import { Icon } from '@/components/icons';
import { NewListDialog } from '@/components/todos/list-dialogs';
import {
    errorTextClassName,
    inputClassName,
    labelClassName,
    primaryButtonClassName,
} from '@/lib/styles';
import type { TodoListOption } from '@/types/daybook';

type QuickTaskWidgetProps = {
    todoLists: TodoListOption[];
};

export function QuickTaskWidget({ todoLists }: QuickTaskWidgetProps) {
    const titleId = useId();
    const dueDateId = useId();
    const listId = useId();
    const titleErrorId = useId();
    const dueDateErrorId = useId();
    const [newListOpen, setNewListOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        due_date: '',
        todo_list_id: todoLists[0] ? String(todoLists[0].id) : '',
    });

    useEffect(() => {
        if (data.todo_list_id === '' && todoLists.length > 0) {
            setData('todo_list_id', String(todoLists[0].id));
        }
    }, [data.todo_list_id, setData, todoLists]);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post(storeTask.url(), {
            preserveScroll: true,
            onSuccess: () => reset('title', 'due_date'),
        });
    }

    return (
        <div className="flex flex-1 flex-col gap-3">
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={titleId} className={labelClassName}>
                        Task description
                    </label>
                    <input
                        id={titleId}
                        name="title"
                        type="text"
                        value={data.title}
                        onChange={(event) =>
                            setData('title', event.target.value)
                        }
                        placeholder="What needs to get done?"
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                            <label htmlFor={listId} className={labelClassName}>
                                Task list
                            </label>
                            <button
                                type="button"
                                onClick={() => setNewListOpen(true)}
                                className="text-[11px] font-medium text-stone-600 underline underline-offset-2 transition-colors hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:text-stone-400 dark:hover:text-stone-100"
                            >
                                New list
                            </button>
                        </div>
                        <select
                            id={listId}
                            name="todo_list_id"
                            value={data.todo_list_id}
                            onChange={(event) =>
                                setData('todo_list_id', event.target.value)
                            }
                            className={inputClassName}
                        >
                            {todoLists.length === 0 ? (
                                <option value="">No lists yet</option>
                            ) : (
                                todoLists.map((list) => (
                                    <option key={list.id} value={list.id}>
                                        {list.name}
                                    </option>
                                ))
                            )}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={dueDateId} className={labelClassName}>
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
                            aria-invalid={Boolean(errors.due_date)}
                            aria-describedby={
                                errors.due_date ? dueDateErrorId : undefined
                            }
                            className={inputClassName}
                        />
                        {errors.due_date && (
                            <p
                                id={dueDateErrorId}
                                role="alert"
                                className={errorTextClassName}
                            >
                                {errors.due_date}
                            </p>
                        )}
                    </div>
                </div>

                {errors.todo_list_id && (
                    <p role="alert" className={errorTextClassName}>
                        {errors.todo_list_id}
                    </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-stone-500 dark:text-stone-400">
                        {todoLists.length === 0
                            ? 'Create a list or add a task to start with a default list'
                            : 'Added to your selected list'}
                    </span>
                    <button
                        type="submit"
                        disabled={processing}
                        className={primaryButtonClassName}
                    >
                        <Icon name="plus" className="size-4" />
                        <span>{processing ? 'Adding…' : 'Add task'}</span>
                    </button>
                </div>
            </form>

            {newListOpen && (
                <NewListDialog
                    stayOnPage
                    onClose={() => setNewListOpen(false)}
                />
            )}
        </div>
    );
}
