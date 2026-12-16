import type { IconName } from '@/components/icons';
import {
    calendar,
    dashboard,
    habits,
    journal,
    notes,
    settings,
    sketchbook,
    todos,
} from '@/routes';

export type NavItem = {
    label: string;
    href: string;
    icon: IconName;
};

export const mainNavigation: NavItem[] = [
    { label: 'Dashboard', href: dashboard().url, icon: 'dashboard' },
    { label: 'Journal', href: journal().url, icon: 'journal' },
    { label: 'Notes', href: notes().url, icon: 'notes' },
    { label: 'To-do Lists', href: todos().url, icon: 'tasks' },
    { label: 'Habits', href: habits().url, icon: 'habits' },
    { label: 'Sketchbook', href: sketchbook().url, icon: 'sketchbook' },
    { label: 'Calendar', href: calendar().url, icon: 'calendar' },
    { label: 'Settings', href: settings().url, icon: 'settings' },
];

export const mobilePrimaryNavigation = mainNavigation.slice(0, 4);
export const mobileSecondaryNavigation = mainNavigation.slice(4);

export function isNavigationItemActive(
    currentUrl: string,
    href: string,
): boolean {
    const currentPath =
        (currentUrl.split('?')[0] ?? '/').replace(/\/$/, '') || '/';
    const targetPath = href.replace(/\/$/, '') || '/';

    if (targetPath === '/dashboard') {
        return currentPath === targetPath;
    }

    return (
        currentPath === targetPath || currentPath.startsWith(`${targetPath}/`)
    );
}
