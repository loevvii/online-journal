import { Icon } from '@/components/icons';
import { useTheme } from '@/hooks/use-theme';
import { iconButtonClassName } from '@/lib/styles';
import { cn } from '@/lib/utils';

type ThemeToggleProps = {
    className?: string;
    showLabel?: boolean;
};

export function ThemeToggle({
    className,
    showLabel = false,
}: ThemeToggleProps) {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === 'dark';
    const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={showLabel ? undefined : label}
            title={label}
            className={cn(
                iconButtonClassName,
                showLabel && 'justify-start gap-2 px-3',
                className,
            )}
        >
            <Icon name={isDark ? 'sun' : 'moon'} className="size-4" />
            {showLabel && (
                <span className="text-sm font-medium">
                    {isDark ? 'Light mode' : 'Dark mode'}
                </span>
            )}
        </button>
    );
}
