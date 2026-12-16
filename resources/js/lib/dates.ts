const shortDateFormatter = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
});

const longDateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
});

const monthYearFormatter = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
});

const monthShortFormatter = new Intl.DateTimeFormat(undefined, {
    month: 'short',
});

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
});

export function startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
}

export function addDays(date: Date, days: number): Date {
    return new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate() + days,
        12,
    );
}

export function isSameDay(first: Date, second: Date): boolean {
    return (
        first.getFullYear() === second.getFullYear() &&
        first.getMonth() === second.getMonth() &&
        first.getDate() === second.getDate()
    );
}

export function formatDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export function formatShortDate(date: Date | string): string {
    const value = typeof date === 'string' ? new Date(date) : date;

    return shortDateFormatter.format(value);
}

export function formatLongDate(date: Date | string): string {
    const value = typeof date === 'string' ? new Date(date) : date;

    return longDateFormatter.format(value);
}

export function formatMonthYear(date: Date): string {
    return monthYearFormatter.format(date);
}

export function formatMonthShort(date: Date): string {
    return monthShortFormatter.format(date);
}

export function parseDateKey(key: string): Date {
    const [year, month, day] = key.split('-').map(Number);

    return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1, 12);
}

export function formatMonthKey(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function formatDateTime(date: Date | string): string {
    const value = typeof date === 'string' ? new Date(date) : date;

    return dateTimeFormatter.format(value);
}

export function formatDateOnly(date: string): string {
    return formatShortDate(`${date}T12:00:00`);
}
