import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Icon } from '@/components/icons';
import { ThemeToggle } from '@/components/theme-toggle';
import {
    isNavigationItemActive,
    mobilePrimaryNavigation,
    mobileSecondaryNavigation,
} from '@/lib/navigation';
import { iconButtonClassName, secondaryButtonClassName } from '@/lib/styles';
import { getInitials } from '@/lib/user';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';

export function MobileNav() {
    const { url, props } = usePage();
    const user = props.auth.user;
    const [menuOpen, setMenuOpen] = useState(false);
    const secondaryActive = mobileSecondaryNavigation.some((item) =>
        isNavigationItemActive(url, item.href),
    );

    useEffect(() => {
        if (!menuOpen) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setMenuOpen(false);
            }
        }

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [menuOpen]);

    return (
        <>
            <nav
                aria-label="Mobile primary navigation"
                className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden dark:border-stone-800 dark:bg-stone-900/95"
            >
                <ul className="grid grid-cols-5">
                    {mobilePrimaryNavigation.map((item) => {
                        const active = isNavigationItemActive(url, item.href);
                        const shortLabel =
                            item.label === 'To-do Lists' ? 'Tasks' : item.label;

                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={cn(
                                        'flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-stone-500',
                                        active
                                            ? 'text-stone-900 dark:text-stone-50'
                                            : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100',
                                    )}
                                >
                                    <Icon
                                        name={item.icon}
                                        className={cn(
                                            'size-5',
                                            active &&
                                                'text-emerald-600 dark:text-emerald-400',
                                        )}
                                    />
                                    <span className="truncate">
                                        {shortLabel}
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                    <li>
                        <button
                            type="button"
                            onClick={() => setMenuOpen(true)}
                            aria-expanded={menuOpen}
                            aria-haspopup="dialog"
                            className={cn(
                                'flex min-h-14 w-full flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-stone-500',
                                secondaryActive
                                    ? 'text-stone-900 dark:text-stone-50'
                                    : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100',
                            )}
                        >
                            <Icon
                                name="more"
                                className={cn(
                                    'size-5',
                                    secondaryActive &&
                                        'text-emerald-600 dark:text-emerald-400',
                                )}
                            />
                            <span>More</span>
                        </button>
                    </li>
                </ul>
            </nav>

            {menuOpen && (
                <div
                    className="fixed inset-0 z-50 md:hidden"
                    role="dialog"
                    aria-modal="true"
                    aria-label="More navigation"
                >
                    <button
                        type="button"
                        className="absolute inset-0 bg-stone-950/40"
                        aria-label="Close navigation menu"
                        onClick={() => setMenuOpen(false)}
                    />
                    <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-stone-200 bg-white px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] dark:border-stone-800 dark:bg-stone-950">
                        <div
                            className="mx-auto mb-4 h-1 w-10 rounded-full bg-stone-200 dark:bg-stone-700"
                            aria-hidden="true"
                        />
                        <div className="mb-4 flex items-center justify-between gap-3 px-1">
                            <div className="flex min-w-0 items-center gap-3">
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
                            <button
                                type="button"
                                onClick={() => setMenuOpen(false)}
                                aria-label="Close navigation menu"
                                className={iconButtonClassName}
                            >
                                <Icon name="close" className="size-4" />
                            </button>
                        </div>

                        <nav aria-label="Secondary navigation">
                            <ul className="grid grid-cols-2 gap-2">
                                {mobileSecondaryNavigation.map((item) => {
                                    const active = isNavigationItemActive(
                                        url,
                                        item.href,
                                    );

                                    return (
                                        <li key={item.href}>
                                            <Link
                                                href={item.href}
                                                onClick={() =>
                                                    setMenuOpen(false)
                                                }
                                                aria-current={
                                                    active ? 'page' : undefined
                                                }
                                                className={cn(
                                                    'flex min-h-12 items-center gap-3 rounded-xl border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500',
                                                    active
                                                        ? 'border-stone-300 bg-stone-100 text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-50'
                                                        : 'border-stone-200 text-stone-700 hover:bg-stone-50 dark:border-stone-800 dark:text-stone-300 dark:hover:bg-stone-900',
                                                )}
                                            >
                                                <Icon
                                                    name={item.icon}
                                                    className={cn(
                                                        'size-4',
                                                        active &&
                                                            'text-emerald-600 dark:text-emerald-400',
                                                    )}
                                                />
                                                <span>{item.label}</span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </nav>

                        <div className="mt-4 flex flex-col gap-2 border-t border-stone-200 pt-4 dark:border-stone-800">
                            <ThemeToggle showLabel className="w-full" />
                            <Link
                                href={logout()}
                                method="post"
                                as="button"
                                className={cn(
                                    secondaryButtonClassName,
                                    'w-full',
                                )}
                            >
                                <Icon name="logout" className="size-4" />
                                <span>Log out</span>
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
