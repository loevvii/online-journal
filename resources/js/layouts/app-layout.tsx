import { Link } from '@inertiajs/react';
import { Icon } from '@/components/icons';
import { FlashBanner } from '@/components/flash-banner';
import { MobileNav } from '@/components/mobile-nav';
import { AppSidebar } from '@/components/app-sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { dashboard } from '@/routes';
import type { ReactNode } from 'react';

type AppLayoutProps = {
    children: ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
    return (
        <div className="min-h-screen bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-50">
            <div className="flex min-h-screen">
                <AppSidebar />

                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-stone-200 bg-stone-50/95 px-4 backdrop-blur md:hidden dark:border-stone-800 dark:bg-stone-950/95">
                        <Link
                            href={dashboard()}
                            className="flex items-center gap-2 rounded-md text-sm font-semibold tracking-tight text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:text-stone-50"
                        >
                            <span className="flex size-7 items-center justify-center rounded-lg bg-stone-900 text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                                <Icon name="journal" className="size-3.5" />
                            </span>
                            <span>Daybook</span>
                        </Link>
                        <ThemeToggle />
                    </header>

                    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:pb-10 lg:px-8">
                        <FlashBanner />
                        {children}
                    </main>
                </div>
            </div>

            <MobileNav />
        </div>
    );
}
