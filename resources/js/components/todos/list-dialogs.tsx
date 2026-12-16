import { useForm } from '@inertiajs/react';
import { useId } from 'react';
import type { FormEvent } from 'react';
import {
    store as storeList,
    update as updateList,
} from '@/actions/App/Http/Controllers/TodoListController';
import { Modal } from '@/components/modal';
import {
    errorTextClassName,
    inputClassName,
    labelClassName,
    primaryButtonClassName,
    secondaryButtonClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import type { TodoListSummary } from '@/types/daybook';

type NewListDialogProps = {
    onClose: () => void;
    stayOnPage?: boolean;
};

export function NewListDialog({
    onClose,
    stayOnPage = false,
}: NewListDialogProps) {
    const nameId = useId();
    const descriptionId = useId();
    const nameErrorId = useId();

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            description: '',
            stay_on_page: stayOnPage,
        });

    function handleClose() {
        if (processing) {
            return;
        }

        reset();
        clearErrors();
        onClose();
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post(storeList.url(), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    }

    return (
        <Modal
            open
            onClose={handleClose}
            title="New list"
            description="Create a list to group related tasks together."
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={nameId} className={labelClassName}>
                        List name
                    </label>
                    <input
                        id={nameId}
                        name="name"
                        type="text"
                        autoFocus
                        value={data.name}
                        onChange={(event) =>
                            setData('name', event.target.value)
                        }
                        placeholder="e.g. Work"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? nameErrorId : undefined}
                        className={inputClassName}
                    />
                    {errors.name && (
                        <p
                            id={nameErrorId}
                            role="alert"
                            className={errorTextClassName}
                        >
                            {errors.name}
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
                        rows={3}
                        value={data.description}
                        onChange={(event) =>
                            setData('description', event.target.value)
                        }
                        placeholder="What is this list for?"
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

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={handleClose}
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
                        {processing ? 'Creating…' : 'Create list'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

type RenameListDialogProps = {
    list: TodoListSummary;
    onClose: () => void;
};

export function RenameListDialog({ list, onClose }: RenameListDialogProps) {
    const nameId = useId();
    const descriptionId = useId();
    const nameErrorId = useId();

    const { data, setData, patch, processing, errors } = useForm({
        name: list.name,
        description: list.description ?? '',
    });

    function handleClose() {
        if (processing) {
            return;
        }

        onClose();
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        patch(updateList.url(list.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => onClose(),
        });
    }

    return (
        <Modal
            open
            onClose={handleClose}
            title="Rename list"
            description="Update the list name and description."
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={nameId} className={labelClassName}>
                        List name
                    </label>
                    <input
                        id={nameId}
                        name="name"
                        type="text"
                        autoFocus
                        value={data.name}
                        onChange={(event) =>
                            setData('name', event.target.value)
                        }
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? nameErrorId : undefined}
                        className={inputClassName}
                    />
                    {errors.name && (
                        <p
                            id={nameErrorId}
                            role="alert"
                            className={errorTextClassName}
                        >
                            {errors.name}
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

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={handleClose}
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
    );
}
