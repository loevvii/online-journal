import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Icon } from '@/components/icons';
import { cn } from '@/lib/utils';

type ModalProps = {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
};

export function Modal({
    open,
    onClose,
    title,
    description,
    children,
    className,
}: ModalProps) {
    useEffect(() => {
        if (!open) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                onClose();
            }
        }

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
            role="dialog"
            aria-modal="true"
            aria-label={title}
        >
            <button
                type="button"
                className="absolute inset-0 bg-stone-950/40"
                aria-label="Close dialog"
                onClick={onClose}
            />
            <div
                className={cn(
                    'relative z-10 max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-stone-200 bg-white p-5 shadow-xl sm:p-6 dark:border-stone-800 dark:bg-stone-900',
                    className,
                )}
            >
                <div className="mb-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <h2 className="text-base font-semibold tracking-tight text-stone-900 dark:text-stone-100">
                            {title}
                        </h2>
                        {description && (
                            <p className="mt-1 text-sm leading-6 text-stone-500 dark:text-stone-400">
                                {description}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-lg text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                    >
                        <Icon name="close" className="size-4" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}
