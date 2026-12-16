import type { ReactNode } from 'react';
import type { IconName } from '@/components/icons';
import { Icon } from '@/components/icons';
import { cn } from '@/lib/utils';

type EmptyStateProps = {
    icon: IconName;
    title: string;
    description: string;
    action?: ReactNode;
    className?: string;
};

export function EmptyState({
    icon,
    title,
    description,
    action,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                'flex min-w-0 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center dark:border-stone-700 dark:bg-stone-900',
                className,
            )}
        >
            <span className="flex size-11 items-center justify-center rounded-full bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400">
                <Icon name={icon} className="size-5" />
            </span>
            <div className="flex max-w-md flex-col gap-1">
                <h2 className="text-base font-semibold text-stone-900 dark:text-stone-100">
                    {title}
                </h2>
                <p className="text-sm leading-6 text-stone-500 dark:text-stone-400">
                    {description}
                </p>
            </div>
            {action && <div className="pt-1">{action}</div>}
        </div>
    );
}
