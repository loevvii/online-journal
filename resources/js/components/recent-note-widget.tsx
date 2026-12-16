import { Link } from '@inertiajs/react';
import { show as showNote } from '@/actions/App/Http/Controllers/NotesController';
import { formatShortDate } from '@/lib/dates';
import { textLinkClassName } from '@/lib/styles';
import { cn } from '@/lib/utils';
import type { RecentNote } from '@/types/daybook';

type RecentNoteWidgetProps = {
    note: RecentNote | null;
};

export function RecentNoteWidget({ note }: RecentNoteWidgetProps) {
    if (!note) {
        return (
            <p className="text-sm leading-6 text-stone-500 dark:text-stone-400">
                Your most recently created note will appear here.
            </p>
        );
    }

    return (
        <article className="flex flex-1 flex-col gap-3">
            <div className="flex flex-col gap-1.5">
                <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100">
                    {note.title}
                </h3>
                <p className="line-clamp-3 text-sm leading-6 text-stone-600 dark:text-stone-400">
                    {note.preview || 'This note has no content yet.'}
                </p>
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 dark:border-stone-800">
                <p className="text-xs text-stone-500 dark:text-stone-400">
                    Created{' '}
                    <time dateTime={note.createdAt ?? undefined}>
                        {note.createdAt
                            ? formatShortDate(note.createdAt)
                            : 'Just now'}
                    </time>
                </p>
                <Link
                    href={showNote(note.id)}
                    className={cn(textLinkClassName, 'text-sm')}
                >
                    Open note
                </Link>
            </div>
        </article>
    );
}
