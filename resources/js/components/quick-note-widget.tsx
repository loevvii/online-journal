import { Link, useForm, usePage } from '@inertiajs/react';
import { useId } from 'react';
import type { FormEvent } from 'react';
import {
    show as showNote,
    store as storeNote,
} from '@/actions/App/Http/Controllers/NotesController';
import { Icon } from '@/components/icons';
import {
    errorTextClassName,
    inputClassName,
    labelClassName,
    primaryButtonClassName,
    textLinkClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';

export function QuickNoteWidget() {
    const titleId = useId();
    const contentId = useId();
    const titleErrorId = useId();
    const contentErrorId = useId();
    const { flash } = usePage().props;

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        content: '',
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post(storeNote.url(), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    }

    return (
        <div className="flex flex-1 flex-col gap-3">
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={titleId} className={labelClassName}>
                        Note title
                    </label>
                    <input
                        id={titleId}
                        name="title"
                        type="text"
                        value={data.title}
                        onChange={(event) =>
                            setData('title', event.target.value)
                        }
                        placeholder="Give your note a title"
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
                    <label htmlFor={contentId} className={labelClassName}>
                        Note content
                    </label>
                    <textarea
                        id={contentId}
                        name="content"
                        rows={3}
                        value={data.content}
                        onChange={(event) =>
                            setData('content', event.target.value)
                        }
                        placeholder="Write down a thought…"
                        aria-invalid={Boolean(errors.content)}
                        aria-describedby={
                            errors.content ? contentErrorId : undefined
                        }
                        className={cn(
                            inputClassName,
                            'min-h-20 resize-y leading-6',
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

                {flash.createdNote && (
                    <p
                        role="status"
                        className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                    >
                        <span>Note created.</span>
                        <Link
                            href={showNote(flash.createdNote.id)}
                            className={cn(textLinkClassName, 'text-xs')}
                        >
                            Open note
                        </Link>
                    </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-stone-500 dark:text-stone-400">
                        Saved straight to your notes
                    </span>
                    <button
                        type="submit"
                        disabled={processing}
                        className={primaryButtonClassName}
                    >
                        <Icon name="plus" className="size-4" />
                        <span>{processing ? 'Creating…' : 'Create note'}</span>
                    </button>
                </div>
            </form>
        </div>
    );
}
