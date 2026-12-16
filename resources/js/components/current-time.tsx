import { useEffect, useState } from 'react';
import { formatLongDate } from '@/lib/dates';

const timeFormatter = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
});

export function CurrentTime() {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 1000);

        return () => window.clearInterval(timer);
    }, []);

    return (
        <header className="flex flex-col items-center gap-0.5 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl dark:text-stone-50">
                <time dateTime={now.toISOString()}>
                    {timeFormatter.format(now)}
                </time>
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-400">
                {formatLongDate(now)}
            </p>
        </header>
    );
}
