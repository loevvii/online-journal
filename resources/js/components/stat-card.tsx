import type { IconName } from '@/components/icons';
import { Icon } from '@/components/icons';
import { cn } from '@/lib/utils';

type StatCardProps = {
    label: string;
    value: string | number;
    hint?: string;
    icon?: IconName;
    className?: string;
};

export function StatCard({
    label,
    value,
    hint,
    icon,
    className,
}: StatCardProps) {
    return (
        <div
            className={cn(
                'flex min-w-0 flex-col gap-0.5 rounded-lg border border-stone-200 bg-stone-50/70 p-2.5 dark:border-stone-800 dark:bg-stone-950/50',
                className,
            )}
        >
            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] leading-4 font-medium text-stone-500 dark:text-stone-400">
                    {label}
                </span>
                {icon && (
                    <Icon
                        name={icon}
                        className="size-4 shrink-0 text-stone-400 dark:text-stone-500"
                    />
                )}
            </div>
            <span className="text-lg font-semibold tracking-tight text-stone-900 sm:text-xl dark:text-stone-50">
                {value}
            </span>
            {hint && (
                <span className="text-[11px] leading-4 text-stone-500 dark:text-stone-400">
                    {hint}
                </span>
            )}
        </div>
    );
}
