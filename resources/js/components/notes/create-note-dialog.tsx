import { useForm } from '@inertiajs/react';
import { useId } from 'react';
import type { FormEvent } from 'react';
import { store as storeNote } from '@/actions/App/Http/Controllers/NotesController';
import { Modal } from '@/components/modal';
import {
    errorTextClassName,
    inputClassName,
    labelClassName,
    primaryButtonClassName,
    secondaryButtonClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import type { NoteCategory } from '@/types/daybook';

type CreateNoteDialogProps = {
    open: boolean;
    categories: NoteCategory[];
    onClose: () => void;
};

export function CreateNoteDialog({
    open,
    categories,
    onClose,
}: CreateNoteDialogProps) {
    const titleId = useId();
    const contentId = useId();
    const categoryId = useId();
    const titleErrorId = useId();
    const contentErrorId = useId();
    const categoryErrorId = useId();

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            title: '',
            content: '',
            category_id: '',
            open_editor: true,
        });

    function handleClose() {
        reset();
        clearErrors();
        onClose();
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post(storeNote.url(), {
            preserveScroll: true,
            preserveState: true,
        });
    }

    return (
        <Modal
            open={open}
            onClose={handleClose}
            title="Create a note"
            description="Start with a title and optional content, then open the editor."
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={titleId} className={labelClassName}>
                        Note title
                    </label>
                    <input
                        id={titleId}
                        name="title"
                        type="text"
                        autoFocus
                        value={data.title}
                        onChange={(event) =>
                            setData('title', event.target.value)
                        }
                        placeholder="e.g. Project ideas"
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
                    <label htmlFor={categoryId} className={labelClassName}>
                        Category{' '}
                        <span className="font-normal text-stone-400 dark:text-stone-500">
                            (optional)
                        </span>
                    </label>
                    <select
                        id={categoryId}
                        name="category_id"
                        value={data.category_id}
                        onChange={(event) =>
                            setData('category_id', event.target.value)
                        }
                        aria-invalid={Boolean(errors.category_id)}
                        aria-describedby={
                            errors.category_id ? categoryErrorId : undefined
                        }
                        className={inputClassName}
                    >
                        <option value="">No category</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                    {errors.category_id && (
                        <p
                            id={categoryErrorId}
                            role="alert"
                            className={errorTextClassName}
                        >
                            {errors.category_id}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor={contentId} className={labelClassName}>
                        Initial content{' '}
                        <span className="font-normal text-stone-400 dark:text-stone-500">
                            (optional)
                        </span>
                    </label>
                    <textarea
                        id={contentId}
                        name="content"
                        rows={4}
                        value={data.content}
                        onChange={(event) =>
                            setData('content', event.target.value)
                        }
                        placeholder="Start writing…"
                        aria-invalid={Boolean(errors.content)}
                        aria-describedby={
                            errors.content ? contentErrorId : undefined
                        }
                        className={cn(
                            inputClassName,
                            'min-h-24 resize-y leading-6',
                        )}
                    />
                    {errors.content && (
                        <p
                            id={contentErrorId}
                            role="alert"
                            className={errorTextClassName}
                        >
                            {errors.content}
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
                        {processing ? 'Creating…' : 'Create and open'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
