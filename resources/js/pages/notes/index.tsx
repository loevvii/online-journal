import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { index as notesIndex } from '@/actions/App/Http/Controllers/NotesController';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icons';
import { CategoryManager } from '@/components/notes/category-manager';
import { CreateNoteDialog } from '@/components/notes/create-note-dialog';
import { NoteCard } from '@/components/notes/note-card';
import { PageHeader } from '@/components/page-header';
import AppLayout from '@/layouts/app-layout';
import {
    inputClassName,
    labelClassName,
    primaryButtonClassName,
    secondaryButtonClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import type {
    NoteCategory,
    NoteFilters,
    NoteRecord,
    NoteSort,
} from '@/types/daybook';

type NotesIndexProps = {
    notes: NoteRecord[];
    categories: NoteCategory[];
    filters: NoteFilters;
};

const sortOptions: { value: NoteSort; label: string }[] = [
    { value: 'created_desc', label: 'Newest created' },
    { value: 'created_asc', label: 'Oldest created' },
    { value: 'updated_desc', label: 'Recently edited' },
    { value: 'updated_asc', label: 'Least recently edited' },
];

export default function NotesIndex({
    notes,
    categories,
    filters,
}: NotesIndexProps) {
    const [searchInput, setSearchInput] = useState(filters.search);
    const [isLoading, setIsLoading] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [createOpen, setCreateOpen] = useState(false);
    const [categoriesOpen, setCategoriesOpen] = useState(false);

    useEffect(() => {
        setSearchInput(filters.search);
    }, [filters.search]);

    function visitWithFilters(overrides: Partial<NoteFilters> = {}) {
        const next = { ...filters, ...overrides };
        const query: Record<string, string> = { sort: next.sort };

        if (next.search !== '') {
            query.search = next.search;
        }

        if (next.category !== null) {
            query.category = String(next.category);
        }

        router.get(notesIndex.url(), query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => {
                setIsLoading(true);
                setLoadError(null);
            },
            onFinish: () => setIsLoading(false),
            onNetworkError: () => {
                setLoadError(
                    'Unable to load notes. Check your connection and try again.',
                );
            },
            onHttpException: () => {
                setLoadError('Something went wrong while loading notes.');
            },
        });
    }

    useEffect(() => {
        if (searchInput === filters.search) {
            return;
        }

        const timer = window.setTimeout(() => {
            visitWithFilters({ search: searchInput.trim() });
        }, 350);

        return () => window.clearTimeout(timer);
    }, [searchInput, filters.search]);

    const hasActiveFilters = filters.search !== '' || filters.category !== null;

    function clearFilters() {
        setSearchInput('');
        visitWithFilters({ search: '', category: null, sort: 'created_desc' });
    }

    return (
        <AppLayout>
            <Head title="Notes" />

            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Notes"
                    description="Capture ideas, meeting notes, and longer thoughts in one organized place."
                    action={
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setCategoriesOpen(true)}
                                className={secondaryButtonClassName}
                            >
                                <Icon name="folder" className="size-4" />
                                <span>Categories</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setCreateOpen(true)}
                                className={primaryButtonClassName}
                            >
                                <Icon name="plus" className="size-4" />
                                <span>New note</span>
                            </button>
                        </div>
                    }
                />

                <section className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-end dark:border-stone-800 dark:bg-stone-900">
                    <div className="min-w-0 flex-1">
                        <label htmlFor="notes-search" className="sr-only">
                            Search notes
                        </label>
                        <div className="relative">
                            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-stone-400">
                                <Icon name="search" className="size-4" />
                            </span>
                            <input
                                id="notes-search"
                                type="search"
                                value={searchInput}
                                onChange={(event) =>
                                    setSearchInput(event.target.value)
                                }
                                placeholder="Search notes by title or content"
                                className={cn(inputClassName, 'pl-9')}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:flex sm:items-end">
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="notes-category-filter"
                                className={labelClassName}
                            >
                                Category
                            </label>
                            <select
                                id="notes-category-filter"
                                value={filters.category ?? ''}
                                onChange={(event) =>
                                    visitWithFilters({
                                        category:
                                            event.target.value === ''
                                                ? null
                                                : Number(event.target.value),
                                    })
                                }
                                className={inputClassName}
                            >
                                <option value="">All categories</option>
                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="notes-sort"
                                className={labelClassName}
                            >
                                Sort by
                            </label>
                            <select
                                id="notes-sort"
                                value={filters.sort}
                                onChange={(event) =>
                                    visitWithFilters({
                                        sort: event.target.value as NoteSort,
                                    })
                                }
                                className={inputClassName}
                            >
                                {sortOptions.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </section>

                {isLoading ? (
                    <div
                        className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
                        aria-busy="true"
                        aria-label="Loading notes"
                    >
                        {Array.from({ length: 3 }).map((_, index) => (
                            <div
                                key={index}
                                className="flex h-44 animate-pulse flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900"
                            >
                                <div className="h-4 w-2/3 rounded bg-stone-100 dark:bg-stone-800" />
                                <div className="h-3 w-1/3 rounded bg-stone-100 dark:bg-stone-800" />
                                <div className="h-3 w-full rounded bg-stone-100 dark:bg-stone-800" />
                                <div className="h-3 w-5/6 rounded bg-stone-100 dark:bg-stone-800" />
                            </div>
                        ))}
                    </div>
                ) : loadError ? (
                    <div
                        role="alert"
                        className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                    >
                        <p>{loadError}</p>
                        <button
                            type="button"
                            onClick={() =>
                                visitWithFilters({
                                    search: searchInput.trim(),
                                })
                            }
                            className={secondaryButtonClassName}
                        >
                            Try again
                        </button>
                    </div>
                ) : notes.length === 0 ? (
                    hasActiveFilters ? (
                        <EmptyState
                            icon="search"
                            title="No notes match your filters"
                            description="Try a different search term or clear the filters to view all of your notes."
                            action={
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className={secondaryButtonClassName}
                                >
                                    Clear filters
                                </button>
                            }
                        />
                    ) : (
                        <EmptyState
                            icon="notes"
                            title="No notes yet"
                            description="Create your first note to start capturing ideas and writing."
                            action={
                                <button
                                    type="button"
                                    onClick={() => setCreateOpen(true)}
                                    className={primaryButtonClassName}
                                >
                                    <Icon name="plus" className="size-4" />
                                    <span>Create note</span>
                                </button>
                            }
                        />
                    )
                ) : (
                    <div className="flex flex-col gap-3">
                        <p className="text-xs text-stone-500 dark:text-stone-400">
                            {notes.length}{' '}
                            {notes.length === 1 ? 'note' : 'notes'}
                            {hasActiveFilters ? ' matching your filters' : ''}
                        </p>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {notes.map((note) => (
                                <NoteCard key={note.id} note={note} />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <CreateNoteDialog
                open={createOpen}
                categories={categories}
                onClose={() => setCreateOpen(false)}
            />
            <CategoryManager
                open={categoriesOpen}
                categories={categories}
                onClose={() => setCategoriesOpen(false)}
            />
        </AppLayout>
    );
}
