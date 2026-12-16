import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Icon } from '@/components/icons';
import { ThemeToggle } from '@/components/theme-toggle';
import { home } from '@/routes';

type AuthLayoutProps = {
    title: string;
    description: string;
    children: ReactNode;
    footer: ReactNode;
};

export default function AuthLayout({
    title,
    description,
    children,
    footer,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-50">
            <Head title={title} />

            <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
                <Link
                    href={home()}
                    className="flex items-center gap-2.5 rounded-md text-base font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500"
                >
                    <span className="flex size-8 items-center justify-center rounded-lg bg-stone-900 text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                        <Icon name="journal" className="size-4" />
                    </span>
                    <span>Daybook</span>
                </Link>
                <ThemeToggle />
            </header>

            <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
                <div className="w-full max-w-md">
                    <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 dark:border-stone-800 dark:bg-stone-900">
                        <div className="mb-6 flex flex-col gap-1.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
                                {title}
                            </h1>
                            <p className="text-sm leading-6 text-stone-600 dark:text-stone-400">
                                {description}
                            </p>
                        </div>
                        {children}
                    </div>
                    <div className="mt-4 text-center text-sm text-stone-600 dark:text-stone-400">
                        {footer}
                    </div>
                </div>
            </main>
        </div>
    );
}
