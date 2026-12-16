import type { ReactNode, SVGProps } from 'react';
import { cn } from '@/lib/utils';

export type IconName =
    | 'dashboard'
    | 'journal'
    | 'notes'
    | 'tasks'
    | 'habits'
    | 'sketchbook'
    | 'calendar'
    | 'settings'
    | 'menu'
    | 'more'
    | 'close'
    | 'sun'
    | 'moon'
    | 'logout'
    | 'plus'
    | 'chevronLeft'
    | 'chevronRight'
    | 'check'
    | 'search'
    | 'pin'
    | 'trash'
    | 'edit'
    | 'folder';

const iconPaths: Record<IconName, ReactNode> = {
    dashboard: (
        <>
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </>
    ),
    journal: (
        <>
            <path d="M12 6.5C10.5 5.2 8.5 4.5 6 4.5H3v14h3c2.5 0 4.5.7 6 2 1.5-1.3 3.5-2 6-2h3v-14h-3c-2.5 0-4.5.7-6 2Z" />
            <path d="M12 6.5v14" />
        </>
    ),
    notes: (
        <>
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
            <path d="M14 3v5h5" />
            <path d="M9 13h6M9 17h4" />
        </>
    ),
    tasks: (
        <>
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <path d="m8 12 2.5 2.5L16 9" />
        </>
    ),
    habits: (
        <>
            <path d="M12 3c.4 2.6-1.5 4.1-2.4 5.4A5.5 5.5 0 0 0 8 12a4 4 0 0 0 8 0c0-1.4-.6-2.5-1.3-3.4-.4 1-1 1.7-1.7 2.4.2-2.2-.2-5.3-1-8Z" />
            <path d="M9.5 16.5a3 3 0 0 0 5 0" />
        </>
    ),
    sketchbook: (
        <>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </>
    ),
    calendar: (
        <>
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
        </>
    ),
    settings: (
        <>
            <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3" />
            <path d="M1 14h6M9 8h6M17 16h6" />
        </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    more: (
        <>
            <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
            <circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </>
    ),
    close: <path d="M6 6l12 12M18 6 6 18" />,
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
        </>
    ),
    moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />,
    logout: (
        <>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="m16 17 5-5-5-5M21 12H9" />
        </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    chevronLeft: <path d="m15 18-6-6 6-6" />,
    chevronRight: <path d="m9 18 6-6-6-6" />,
    check: <path d="m5 12 4.5 4.5L19 7" />,
    search: (
        <>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
        </>
    ),
    pin: (
        <>
            <path d="M12 17v5" />
            <path d="M9 3h6l-1 6 3.5 3.5H6.5L10 9 9 3Z" />
        </>
    ),
    trash: (
        <>
            <path d="M3 6h18" />
            <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
            <path d="m19 6-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
        </>
    ),
    edit: (
        <>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </>
    ),
    folder: (
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    ),
};

type IconProps = SVGProps<SVGSVGElement> & {
    name: IconName;
};

export function Icon({ name, className, ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn('size-5 shrink-0', className)}
            aria-hidden="true"
            {...props}
        >
            {iconPaths[name]}
        </svg>
    );
}
