import { useForm } from '@inertiajs/react';
import { useId } from 'react';
import type { FormEvent } from 'react';
import {
    store as storeHabit,
    update as updateHabit,
} from '@/actions/App/Http/Controllers/HabitController';
import { Icon } from '@/components/icons';
import { Modal } from '@/components/modal';
import { HABIT_COLORS, HABIT_WEEKDAY_OPTIONS } from '@/lib/habits';
import {
    errorTextClassName,
    inputClassName,
    labelClassName,
    primaryButtonClassName,
    secondaryButtonClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import type { HabitRecord } from '@/types/daybook';

type HabitFormDialogProps = {
    habit?: HabitRecord | null;
    onClose: () => void;
};

export function HabitFormDialog({
    habit = null,
    onClose,
}: HabitFormDialogProps) {
    const nameId = useId();
    const descriptionId = useId();
    const nameErrorId = useId();
    const weekdaysErrorId = useId();

    const isEditing = habit !== null;

    const { data, setData, post, patch, processing, errors } = useForm({
        name: habit?.name ?? '',
        description: habit?.description ?? '',
        color: habit?.color ?? HABIT_COLORS[0],
        scheduled_weekdays: habit?.scheduledWeekdays ?? [0, 1, 2, 3, 4, 5, 6],
    });

    function toggleWeekday(value: number) {
        const next = data.scheduled_weekdays.includes(value)
            ? data.scheduled_weekdays.filter((day) => day !== value)
            : [...data.scheduled_weekdays, value].sort((a, b) => a - b);

        setData('scheduled_weekdays', next);
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => onClose(),
        };

        if (habit) {
            patch(updateHabit.url(habit.id), options);
        } else {
            post(storeHabit.url(), options);
        }
    }

    return (
        <Modal
            open
            onClose={() => {
                if (!processing) {
                    onClose();
                }
            }}
            title={isEditing ? 'Edit habit' : 'New habit'}
            description="Choose a name, color, and the days this habit is scheduled."
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={nameId} className={labelClassName}>
                        Habit name
                    </label>
                    <input
                        id={nameId}
                        name="name"
                        type="text"
                        autoFocus
                        value={data.name}
                        onChange={(event) =>
                            setData('name', event.target.value)
                        }
                        placeholder="e.g. Morning walk"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? nameErrorId : undefined}
                        className={inputClassName}
                    />
                    {errors.name && (
                        <p
                            id={nameErrorId}
                            role="alert"
                            className={errorTextClassName}
                        >
                            {errors.name}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor={descriptionId} className={labelClassName}>
                        Description{' '}
                        <span className="font-normal text-stone-400 dark:text-stone-500">
                            (optional)
                        </span>
                    </label>
                    <textarea
                        id={descriptionId}
                        name="description"
                        rows={2}
                        value={data.description}
                        onChange={(event) =>
                            setData('description', event.target.value)
                        }
                        placeholder="Why does this habit matter?"
                        className={cn(
                            inputClassName,
                            'min-h-16 resize-y leading-6',
                        )}
                    />
                    {errors.description && (
                        <p role="alert" className={errorTextClassName}>
                            {errors.description}
                        </p>
                    )}
                </div>

                <fieldset className="flex flex-col gap-2">
                    <legend className={labelClassName}>Color</legend>
                    <div className="flex flex-wrap gap-2">
                        {HABIT_COLORS.map((color) => {
                            const selected = data.color === color;

                            return (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => setData('color', color)}
                                    aria-label={`Select color ${color}`}
                                    aria-pressed={selected}
                                    className={cn(
                                        'flex size-9 items-center justify-center rounded-full border-2 transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500',
                                        selected
                                            ? 'scale-110 border-stone-900 dark:border-stone-100'
                                            : 'border-transparent hover:scale-105',
                                    )}
                                    style={{ backgroundColor: color }}
                                >
                                    {selected && (
                                        <Icon
                                            name="check"
                                            className="size-4 text-white"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                    {errors.color && (
                        <p role="alert" className={errorTextClassName}>
                            {errors.color}
                        </p>
                    )}
                </fieldset>

                <fieldset className="flex flex-col gap-2">
                    <legend className={labelClassName}>Scheduled days</legend>
                    <div className="grid grid-cols-7 gap-1">
                        {HABIT_WEEKDAY_OPTIONS.map((day) => {
                            const active = data.scheduled_weekdays.includes(
                                day.value,
                            );

                            return (
                                <button
                                    key={day.value}
                                    type="button"
                                    onClick={() => toggleWeekday(day.value)}
                                    aria-pressed={active}
                                    aria-label={day.label}
                                    className={cn(
                                        'min-h-10 rounded-lg border text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500',
                                        active
                                            ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                                            : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-400 dark:hover:bg-stone-800',
                                    )}
                                >
                                    {day.label}
                                </button>
                            );
                        })}
                    </div>
                    {errors.scheduled_weekdays && (
                        <p
                            id={weekdaysErrorId}
                            role="alert"
                            className={errorTextClassName}
                        >
                            {errors.scheduled_weekdays}
                        </p>
                    )}
                </fieldset>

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
                        type="submit"
                        disabled={processing}
                        className={primaryButtonClassName}
                    >
                        {processing
                            ? 'Saving…'
                            : isEditing
                              ? 'Save changes'
                              : 'Create habit'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
