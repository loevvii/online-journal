import { Link } from '@inertiajs/react';
import { show as showNote } from '@/actions/App/Http/Controllers/NotesController';
import { Icon } from '@/components/icons';
import { formatDateTime, formatShortDate } from '@/lib/dates';
import type { NoteRecord } from '@/types/daybook';

type NoteCardProps = {
    note: NoteRecord;
};

export function NoteCard({ note }: NoteCardProps) {
    return (
        <Link
            href={showNote(note.id)}
            className="group flex min-w-0 flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 transition-colors hover:border-stone-300 hover:bg-stone-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700 dark:hover:bg-stone-900/80"
        >
            <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 text-base font-semibold tracking-tight break-words text-stone-900 dark:text-stone-100">
                    {note.title}
                </h2>
                {note.isPinned && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <Icon name="pin" className="size-3" />
                        <span>Pinned</span>
                    </span>
                )}
            </div>

            {note.category && (
                <span className="inline-flex w-fit items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2 py-0.5 text-[11px] font-medium text-stone-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300">
                    <Icon name="folder" className="size-3" />
                    {note.category.name}
                </span>
            )}

            <p className="line-clamp-3 text-sm leading-6 text-stone-600 dark:text-stone-400">
                {note.preview || 'No content yet.'}
            </p>

            <div className="mt-auto flex flex-col gap-1 border-t border-stone-100 pt-3 text-[11px] text-stone-500 dark:border-stone-800 dark:text-stone-400">
                <span>
                    Created{' '}
                    {note.createdAt ? formatShortDate(note.createdAt) : '—'}
                </span>
                <span>
                    Updated{' '}
                    {note.updatedAt ? formatDateTime(note.updatedAt) : '—'}
                </span>
            </div>
        </Link>
    );
}
