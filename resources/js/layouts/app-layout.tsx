import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { home } from '@/routes';

type AppLayoutProps = {
    children: ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
            <header className="border-b border-stone-200/80 bg-white/90 dark:border-stone-800 dark:bg-stone-950/90">
                <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                    <Link
                        href={home()}
                        className="flex items-center gap-2.5 rounded-md text-sm font-semibold tracking-tight text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600 dark:text-stone-50"
                    >
                        <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white shadow-sm dark:bg-emerald-500 dark:text-emerald-950">
                            VJ
                        </span>
                        <span>Virtual Journal</span>
                    </Link>
                    <span className="hidden text-sm text-stone-500 sm:block dark:text-stone-400">
                        Journal · Tasks · Habits · Sketches
                    </span>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
                {children}
            </main>

            <footer className="border-t border-stone-200/80 dark:border-stone-800">
                <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-5 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 dark:text-stone-400">
                    <span>Virtual Journal</span>
                    <span>
                        Built with Laravel, Inertia, React, and Tailwind CSS.
                    </span>
                </div>
            </footer>
        </div>
    );
}
