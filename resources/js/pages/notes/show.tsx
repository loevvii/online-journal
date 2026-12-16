import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';
import {
    destroy as destroyNote,
    update as updateNote,
} from '@/actions/App/Http/Controllers/NotesController';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Icon } from '@/components/icons';
import { RichTextEditor } from '@/components/rich-text-editor';
import AppLayout from '@/layouts/app-layout';
import { formatDateTime } from '@/lib/dates';
import {
    dangerButtonClassName,
    errorTextClassName,
    inputClassName,
    labelClassName,
    secondaryButtonClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import { notes } from '@/routes';
import type { NoteCategory, NoteRecord } from '@/types/daybook';

type NotesShowProps = {
    note: NoteRecord;
    categories: NoteCategory[];
};

type NoteDraft = {
    title: string;
    content: string;
    categoryId: number | null;
    isPinned: boolean;
};

type SaveState = 'saved' | 'unsaved' | 'saving' | 'error';

function toDraft(note: NoteRecord): NoteDraft {
    return {
        title: note.title,
        content: note.content,
        categoryId: note.category?.id ?? null,
        isPinned: note.isPinned,
    };
}

function serializeDraft(draft: NoteDraft): string {
    return JSON.stringify(draft);
}

export default function NotesShow({ note, categories }: NotesShowProps) {
    const titleId = useId();
    const categoryId = useId();
    const titleErrorId = useId();

    const initialDraft = toDraft(note);
    const [draft, setDraft] = useState<NoteDraft>(initialDraft);
    const draftRef = useRef<NoteDraft>(initialDraft);
    const lastSavedRef = useRef<string>(serializeDraft(initialDraft));
    const noteIdRef = useRef<number>(note.id);
    const savingRef = useRef(false);
    const failedRef = useRef(false);
    const deletingRef = useRef(false);
    const timerRef = useRef<number | null>(null);
    const [saveState, setSaveState] = useState<SaveState>('saved');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (noteIdRef.current === note.id) {
            return;
        }

        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }

        const nextDraft = toDraft(note);
        noteIdRef.current = note.id;
        draftRef.current = nextDraft;
        lastSavedRef.current = serializeDraft(nextDraft);
        savingRef.current = false;
        failedRef.current = false;
        setDraft(nextDraft);
        setErrors({});
        setSaveState('saved');
    }, [note]);

    useEffect(() => {
        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        function handleBeforeUnload(event: BeforeUnloadEvent) {
            if (
                savingRef.current ||
                serializeDraft(draftRef.current) !== lastSavedRef.current
            ) {
                event.preventDefault();
                event.returnValue = '';
            }
        }

        window.addEventListener('beforeunload', handleBeforeUnload);

        const removeBeforeListener = router.on('before', () => {
            if (deletingRef.current || savingRef.current) {
                return;
            }

            if (serializeDraft(draftRef.current) === lastSavedRef.current) {
                return;
            }

            const shouldLeave = window.confirm(
                'You have unsaved changes. Leave this note?',
            );

            if (!shouldLeave) {
                return false;
            }

            lastSavedRef.current = serializeDraft(draftRef.current);
        });

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            removeBeforeListener();
        };
    }, []);

    function schedulePersist(delay = 800) {
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
        }

        timerRef.current = window.setTimeout(() => {
            timerRef.current = null;
            persistNow();
        }, delay);
    }

    function persistNow() {
        if (savingRef.current || deletingRef.current) {
            return;
        }

        const noteId = noteIdRef.current;
        const payload = draftRef.current;
        const serialized = serializeDraft(payload);

        if (serialized === lastSavedRef.current) {
            return;
        }

        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }

        savingRef.current = true;
        failedRef.current = false;
        setSaveState('saving');

        router.patch(
            updateNote.url(noteId),
            {
                title:
                    payload.title.trim() === ''
                        ? 'Untitled note'
                        : payload.title.trim(),
                content: payload.content,
                category_id: payload.categoryId,
                is_pinned: payload.isPinned,
            },
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => {
                    if (noteIdRef.current !== noteId) {
                        return;
                    }

                    lastSavedRef.current = serialized;
                    setErrors({});
                    setSaveState(
                        serializeDraft(draftRef.current) === serialized
                            ? 'saved'
                            : 'unsaved',
                    );
                },
                onError: (validationErrors) => {
                    if (noteIdRef.current !== noteId) {
                        return;
                    }

                    failedRef.current = true;
                    setErrors(validationErrors);
                    setSaveState('error');
                },
                onFinish: () => {
                    if (noteIdRef.current !== noteId) {
                        return;
                    }

                    savingRef.current = false;

                    if (
                        !failedRef.current &&
                        serializeDraft(draftRef.current) !==
                            lastSavedRef.current
                    ) {
                        schedulePersist(400);
                    }
                },
            },
        );
    }

    function updateDraft(patch: Partial<NoteDraft>, immediate = false) {
        const next = { ...draftRef.current, ...patch };
        draftRef.current = next;
        setDraft(next);
        failedRef.current = false;
        setSaveState('unsaved');

        if (savingRef.current) {
            return;
        }

        if (immediate) {
            persistNow();
        } else {
            schedulePersist();
        }
    }

    function handleDelete() {
        deletingRef.current = true;
        setDeleting(true);

        router.delete(destroyNote.url(note.id), {
            preserveScroll: true,
            onSuccess: () => setDeleteOpen(false),
            onFinish: () => {
                deletingRef.current = false;
                setDeleting(false);
            },
        });
    }

    const statusLabel =
        saveState === 'saved'
            ? 'Saved'
            : saveState === 'saving'
              ? 'Saving…'
              : saveState === 'error'
                ? 'Save failed'
                : 'Unsaved changes';

    return (
        <AppLayout>
            <Head title={draft.title.trim() || 'Note'} />

            <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href={notes()}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:text-stone-400 dark:hover:text-stone-100"
                    >
                        <Icon name="chevronLeft" className="size-4" />
                        <span>All notes</span>
                    </Link>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() =>
                                updateDraft(
                                    {
                                        isPinned: !draftRef.current.isPinned,
                                    },
                                    true,
                                )
                            }
                            aria-pressed={draft.isPinned}
                            className={cn(
                                secondaryButtonClassName,
                                draft.isPinned &&
                                    'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
                            )}
                        >
                            <Icon name="pin" className="size-4" />
                            <span>{draft.isPinned ? 'Pinned' : 'Pin'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setDeleteOpen(true)}
                            className={dangerButtonClassName}
                        >
                            <Icon name="trash" className="size-4" />
                            <span>Delete</span>
                        </button>
                    </div>
                </div>

                <section className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-4 sm:p-6 dark:border-stone-800 dark:bg-stone-900">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={titleId} className="sr-only">
                            Note title
                        </label>
                        <input
                            id={titleId}
                            type="text"
                            value={draft.title}
                            onChange={(event) =>
                                updateDraft({ title: event.target.value })
                            }
                            onBlur={persistNow}
                            placeholder="Untitled note"
                            maxLength={255}
                            aria-invalid={Boolean(errors.title)}
                            aria-describedby={
                                errors.title ? titleErrorId : undefined
                            }
                            className="min-h-11 w-full rounded-lg border border-transparent bg-transparent px-1 text-2xl font-semibold tracking-tight text-stone-900 placeholder:text-stone-300 focus-visible:border-stone-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-400 sm:text-3xl dark:text-stone-50 dark:placeholder:text-stone-600 dark:focus-visible:border-stone-700"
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

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div className="flex min-w-0 flex-col gap-1.5 sm:w-64">
                            <label
                                htmlFor={categoryId}
                                className={labelClassName}
                            >
                                Category
                            </label>
                            <select
                                id={categoryId}
                                value={draft.categoryId ?? ''}
                                onChange={(event) =>
                                    updateDraft(
                                        {
                                            categoryId:
                                                event.target.value === ''
                                                    ? null
                                                    : Number(
                                                          event.target.value,
                                                      ),
                                        },
                                        true,
                                    )
                                }
                                className={inputClassName}
                            >
                                <option value="">No category</option>
                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                            {errors.category_id && (
                                <p role="alert" className={errorTextClassName}>
                                    {errors.category_id}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1 text-xs text-stone-500 sm:items-end dark:text-stone-400">
                            <span>
                                Created:{' '}
                                <time dateTime={note.createdAt ?? undefined}>
                                    {note.createdAt
                                        ? formatDateTime(note.createdAt)
                                        : '—'}
                                </time>
                            </span>
                            <span>
                                Updated:{' '}
                                <time dateTime={note.updatedAt ?? undefined}>
                                    {note.updatedAt
                                        ? formatDateTime(note.updatedAt)
                                        : '—'}
                                </time>
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div
                            className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400"
                            aria-live="polite"
                        >
                            <span
                                className={cn(
                                    'h-2 w-2 rounded-full',
                                    saveState === 'saved'
                                        ? 'bg-emerald-500'
                                        : saveState === 'error'
                                          ? 'bg-red-500'
                                          : saveState === 'saving'
                                            ? 'animate-pulse bg-amber-500'
                                            : 'bg-stone-400',
                                )}
                                aria-hidden="true"
                            />
                            <span
                                className={cn(
                                    saveState === 'error' &&
                                        'font-medium text-red-600 dark:text-red-400',
                                )}
                            >
                                {statusLabel}
                            </span>
                            {saveState === 'error' && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        failedRef.current = false;
                                        persistNow();
                                    }}
                                    className="font-medium text-stone-900 underline underline-offset-2 dark:text-stone-100"
                                >
                                    Retry
                                </button>
                            )}
                        </div>
                        {errors.content && (
                            <p role="alert" className={errorTextClassName}>
                                {errors.content}
                            </p>
                        )}
                    </div>

                    <RichTextEditor
                        key={note.id}
                        value={draft.content}
                        onChange={(content) => updateDraft({ content })}
                        onBlur={persistNow}
                        placeholder="Start writing…"
                    />
                </section>
            </div>

            <ConfirmDialog
                open={deleteOpen}
                title="Delete note"
                description={`Delete "${draft.title.trim() || 'Untitled note'}"? This cannot be undone.`}
                processing={deleting}
                onConfirm={handleDelete}
                onClose={() => {
                    if (!deleting) {
                        setDeleteOpen(false);
                    }
                }}
            />
        </AppLayout>
    );
}
