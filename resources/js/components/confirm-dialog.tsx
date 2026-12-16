import { Modal } from '@/components/modal';
import { dangerButtonClassName, secondaryButtonClassName } from '@/lib/styles';
import { cn } from '@/lib/utils';

type ConfirmDialogProps = {
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    processing?: boolean;
    onConfirm: () => void;
    onClose: () => void;
};

export function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel = 'Delete',
    processing = false,
    onConfirm,
    onClose,
}: ConfirmDialogProps) {
    return (
        <Modal open={open} onClose={onClose} title={title}>
            <div className="flex flex-col gap-4">
                <p className="text-sm leading-6 text-stone-600 dark:text-stone-400">
                    {description}
                </p>
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className={secondaryButtonClassName}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className={cn(dangerButtonClassName)}
                    >
                        {processing ? 'Deleting…' : confirmLabel}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
