import { Link, usePage } from '@inertiajs/react';
import { Icon } from '@/components/icons';
import { ThemeToggle } from '@/components/theme-toggle';
import { isNavigationItemActive, mainNavigation } from '@/lib/navigation';
import { secondaryButtonClassName } from '@/lib/styles';
import { getInitials } from '@/lib/user';
import { cn } from '@/lib/utils';
import { dashboard, logout } from '@/routes';

export function AppSidebar() {
    const { url, props } = usePage();
    const user = props.auth.user;

    return (
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-stone-200 bg-white md:flex dark:border-stone-800 dark:bg-stone-900">
            <div className="flex h-16 items-center border-b border-stone-200 px-5 dark:border-stone-800">
                <Link
                    href={dashboard()}
                    className="flex items-center gap-2.5 rounded-md text-base font-semibold tracking-tight text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:text-stone-50"
                >
                    <span className="flex size-8 items-center justify-center rounded-lg bg-stone-900 text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                        <Icon name="journal" className="size-4" />
                    </span>
                    <span>Daybook</span>
                </Link>
            </div>

            <nav
                aria-label="Primary"
                className="flex-1 overflow-y-auto px-3 py-4"
            >
                <ul className="flex flex-col gap-1">
                    {mainNavigation.map((item) => {
                        const active = isNavigationItemActive(url, item.href);

                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={cn(
                                        'flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500',
                                        active
                                            ? 'bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-stone-50'
                                            : 'text-stone-600 hover:bg-stone-100/70 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800/60 dark:hover:text-stone-100',
                                    )}
                                >
                                    <Icon
                                        name={item.icon}
                                        className={cn(
                                            'size-4.5',
                                            active &&
                                                'text-emerald-600 dark:text-emerald-400',
                                        )}
                                    />
                                    <span>{item.label}</span>
                                    {active && (
                                        <span
                                            className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                                            aria-hidden="true"
                                        />
                                    )}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            <div className="border-t border-stone-200 p-3 dark:border-stone-800">
                <div className="flex items-center gap-3 px-1 py-2">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-stone-200 text-xs font-semibold text-stone-700 dark:bg-stone-700 dark:text-stone-100">
                        {getInitials(user?.name ?? 'Daybook user')}
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-stone-900 dark:text-stone-100">
                            {user?.name ?? 'Account'}
                        </p>
                        <p className="truncate text-xs text-stone-500 dark:text-stone-400">
                            {user?.email ?? ''}
                        </p>
                    </div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                    <ThemeToggle />
                    <Link
                        href={logout()}
                        method="post"
                        as="button"
                        className={cn(secondaryButtonClassName, 'flex-1')}
                    >
                        <Icon name="logout" className="size-4" />
                        <span>Log out</span>
                    </Link>
                </div>
            </div>
        </aside>
    );
}
