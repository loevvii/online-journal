import { useForm } from '@inertiajs/react';
import { useId } from 'react';
import type { FormEvent } from 'react';
import { store as storeTask } from '@/actions/App/Http/Controllers/TodoTaskController';
import { Icon } from '@/components/icons';
import {
    errorTextClassName,
    inputClassName,
    labelClassName,
    primaryButtonClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import type { TaskPriority } from '@/types/daybook';

type TaskCreateFormProps = {
    todoListId: number;
};

export function TaskCreateForm({ todoListId }: TaskCreateFormProps) {
    const titleId = useId();
    const descriptionId = useId();
    const priorityId = useId();
    const dueDateId = useId();
    const titleErrorId = useId();

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        description: '',
        priority: 'medium' as TaskPriority,
        due_date: '',
        todo_list_id: String(todoListId),
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post(storeTask.url(), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => reset('title', 'description', 'due_date'),
        });
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 border-t border-stone-100 pt-4 dark:border-stone-800"
        >
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Add a task
            </h3>

            <div className="flex flex-col gap-1.5">
                <label htmlFor={titleId} className={labelClassName}>
                    Task
                </label>
                <input
                    id={titleId}
                    name="title"
                    type="text"
                    value={data.title}
                    onChange={(event) => setData('title', event.target.value)}
                    placeholder="What needs to get done?"
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={errors.title ? titleErrorId : undefined}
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
                <label htmlFor={descriptionId} className={labelClassName}>
                    Description{' '}
                    <span className="font-normal text-stone-400 dark:text-stone-500">
                        (optional)
                    </span>
                </label>
                <textarea
                    id={descriptionId}
                    name="description"
                    rows={2}
                    value={data.description}
                    onChange={(event) =>
                        setData('description', event.target.value)
                    }
                    placeholder="Add a little context"
                    className={cn(
                        inputClassName,
                        'min-h-16 resize-y leading-6',
                    )}
                />
                {errors.description && (
                    <p role="alert" className={errorTextClassName}>
                        {errors.description}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={priorityId} className={labelClassName}>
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
                        aria-invalid={Boolean(errors.priority)}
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
                        className={inputClassName}
                    />
                    {errors.due_date && (
                        <p role="alert" className={errorTextClassName}>
                            {errors.due_date}
                        </p>
                    )}
                </div>

                <div className="flex items-end">
                    <button
                        type="submit"
                        disabled={processing}
                        className={cn(primaryButtonClassName, 'w-full')}
                    >
                        <Icon name="plus" className="size-4" />
                        <span>{processing ? 'Adding…' : 'Add task'}</span>
                    </button>
                </div>
            </div>
        </form>
    );
}
