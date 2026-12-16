import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type DashboardCardProps = {
    title: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
};

export function DashboardCard({
    title,
    description,
    action,
    children,
    className,
}: DashboardCardProps) {
    return (
        <section
            className={cn(
                'flex min-w-0 flex-col rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900',
                className,
            )}
        >
            <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h2 className="text-sm font-semibold tracking-tight text-stone-900 dark:text-stone-100">
                        {title}
                    </h2>
                    {description && (
                        <p className="mt-1 text-xs leading-5 text-stone-500 dark:text-stone-400">
                            {description}
                        </p>
                    )}
                </div>
                {action && <div className="shrink-0">{action}</div>}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">{children}</div>
        </section>
    );
}
