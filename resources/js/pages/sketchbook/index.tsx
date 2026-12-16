import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    create as createDrawing,
    destroy as deleteDrawing,
    show as showDrawing,
} from '@/actions/App/Http/Controllers/SketchbookController';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icons';
import { PageHeader } from '@/components/page-header';
import { DrawingPreview } from '@/components/sketchbook/drawing-preview';
import AppLayout from '@/layouts/app-layout';
import { formatDateTime } from '@/lib/dates';
import { primaryButtonClassName, secondaryButtonClassName } from '@/lib/styles';
import { cn } from '@/lib/utils';
import type { DrawingRecord } from '@/types/daybook';

type SketchbookIndexProps = {
    drawings: DrawingRecord[];
};

export default function SketchbookIndex({ drawings }: SketchbookIndexProps) {
    const [deletingDrawing, setDeletingDrawing] =
        useState<DrawingRecord | null>(null);
    const [deleting, setDeleting] = useState(false);

    function handleDelete() {
        if (!deletingDrawing) {
            return;
        }

        setDeleting(true);

        router.delete(deleteDrawing.url(deletingDrawing.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setDeletingDrawing(null),
            onFinish: () => setDeleting(false),
        });
    }

    return (
        <AppLayout>
            <Head title="Sketchbook" />

            <div className="flex flex-col gap-4">
                <PageHeader
                    title="Sketchbook"
                    description="A simple canvas for doodles, diagrams, and visual thinking."
                    action={
                        <Link
                            href={createDrawing()}
                            className={primaryButtonClassName}
                        >
                            <Icon name="plus" className="size-4" />
                            <span>New drawing</span>
                        </Link>
                    }
                />

                {drawings.length === 0 ? (
                    <EmptyState
                        icon="sketchbook"
                        title="Your sketchbook is empty"
                        description="Create your first drawing to start sketching and saving your ideas."
                        action={
                            <Link
                                href={createDrawing()}
                                className={primaryButtonClassName}
                            >
                                <Icon name="plus" className="size-4" />
                                <span>New drawing</span>
                            </Link>
                        }
                    />
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {drawings.map((drawing) => (
                            <article
                                key={drawing.id}
                                className="flex min-w-0 flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900"
                            >
                                <Link
                                    href={showDrawing(drawing.id)}
                                    className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500"
                                >
                                    <DrawingPreview strokes={drawing.strokes} />
                                </Link>

                                <div className="min-w-0">
                                    <h2 className="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">
                                        {drawing.title}
                                    </h2>
                                    <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">
                                        Updated{' '}
                                        {drawing.updatedAt
                                            ? formatDateTime(drawing.updatedAt)
                                            : '—'}{' '}
                                        · {drawing.strokesCount}{' '}
                                        {drawing.strokesCount === 1
                                            ? 'stroke'
                                            : 'strokes'}
                                    </p>
                                </div>

                                <div className="mt-auto flex flex-wrap items-center gap-2">
                                    <Link
                                        href={showDrawing(drawing.id)}
                                        className={cn(
                                            secondaryButtonClassName,
                                            'flex-1',
                                        )}
                                    >
                                        Open
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setDeletingDrawing(drawing)
                                        }
                                        aria-label={`Delete ${drawing.title}`}
                                        className={cn(
                                            secondaryButtonClassName,
                                            'text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/40',
                                        )}
                                    >
                                        <Icon name="trash" className="size-4" />
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>

            <ConfirmDialog
                open={deletingDrawing !== null}
                title="Delete drawing"
                description={
                    deletingDrawing
                        ? `Delete "${deletingDrawing.title}"? This cannot be undone.`
                        : ''
                }
                processing={deleting}
                onConfirm={handleDelete}
                onClose={() => {
                    if (!deleting) {
                        setDeletingDrawing(null);
                    }
                }}
            />
        </AppLayout>
    );
}
