import { router, useForm } from '@inertiajs/react';
import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import {
    destroy as destroyCategory,
    store as storeCategory,
} from '@/actions/App/Http/Controllers/NoteCategoryController';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Icon } from '@/components/icons';
import { Modal } from '@/components/modal';
import {
    errorTextClassName,
    inputClassName,
    labelClassName,
    primaryButtonClassName,
} from '@/lib/styles';
import type { NoteCategory } from '@/types/daybook';

type CategoryManagerProps = {
    open: boolean;
    categories: NoteCategory[];
    onClose: () => void;
};

export function CategoryManager({
    open,
    categories,
    onClose,
}: CategoryManagerProps) {
    const nameId = useId();
    const nameErrorId = useId();
    const [pendingDelete, setPendingDelete] = useState<NoteCategory | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
        });

    function handleClose() {
        reset();
        clearErrors();
        onClose();
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post(storeCategory.url(), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => reset(),
        });
    }

    function handleDelete() {
        if (!pendingDelete) {
            return;
        }

        setDeleting(true);
        router.delete(destroyCategory.url(pendingDelete.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setPendingDelete(null),
            onFinish: () => setDeleting(false),
        });
    }

    return (
        <>
            <Modal
                open={open}
                onClose={handleClose}
                title="Categories"
                description="Create categories to organize and filter your notes."
            >
                <div className="flex flex-col gap-5">
                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-2 sm:flex-row sm:items-end"
                    >
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                            <label htmlFor={nameId} className={labelClassName}>
                                New category
                            </label>
                            <input
                                id={nameId}
                                name="name"
                                type="text"
                                value={data.name}
                                onChange={(event) =>
                                    setData('name', event.target.value)
                                }
                                placeholder="e.g. Work"
                                aria-invalid={Boolean(errors.name)}
                                aria-describedby={
                                    errors.name ? nameErrorId : undefined
                                }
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
                        <button
                            type="submit"
                            disabled={processing}
                            className={primaryButtonClassName}
                        >
                            {processing ? 'Adding…' : 'Add category'}
                        </button>
                    </form>

                    <div className="border-t border-stone-200 pt-4 dark:border-stone-800">
                        <h3 className="mb-2 text-xs font-semibold tracking-wide text-stone-500 uppercase dark:text-stone-400">
                            Existing categories
                        </h3>
                        {categories.length === 0 ? (
                            <p className="text-sm text-stone-500 dark:text-stone-400">
                                No categories yet. Add one above.
                            </p>
                        ) : (
                            <ul className="flex max-h-60 flex-col gap-2 overflow-y-auto">
                                {categories.map((category) => (
                                    <li
                                        key={category.id}
                                        className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 px-3 py-2 dark:border-stone-800"
                                    >
                                        <span className="flex min-w-0 items-center gap-2 text-sm text-stone-800 dark:text-stone-200">
                                            <Icon
                                                name="folder"
                                                className="size-4 text-stone-400"
                                            />
                                            <span className="truncate">
                                                {category.name}
                                            </span>
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPendingDelete(category)
                                            }
                                            aria-label={`Delete ${category.name} category`}
                                            className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg text-stone-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:text-stone-400 dark:hover:bg-red-950/40 dark:hover:text-red-300"
                                        >
                                            <Icon
                                                name="trash"
                                                className="size-4"
                                            />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">
                            Deleting a category keeps its notes and removes
                            their category label.
                        </p>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog
                open={pendingDelete !== null}
                title="Delete category"
                description={
                    pendingDelete
                        ? `Delete "${pendingDelete.name}"? Notes in this category will be kept without a category.`
                        : ''
                }
                processing={deleting}
                onConfirm={handleDelete}
                onClose={() => setPendingDelete(null)}
            />
        </>
    );
}
