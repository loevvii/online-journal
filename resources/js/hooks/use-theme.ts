import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'day2day-theme';
const listeners = new Set<() => void>();
let currentTheme: Theme | null = null;

function resolveInitialTheme(): Theme {
    if (
        typeof document !== 'undefined' &&
        document.documentElement.classList.contains('dark')
    ) {
        return 'dark';
    }

    if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
        return 'dark';
    }

    return 'light';
}

function getTheme(): Theme {
    if (currentTheme === null) {
        currentTheme = resolveInitialTheme();
    }

    return currentTheme;
}

function setTheme(theme: Theme): void {
    currentTheme = theme;

    if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        document.documentElement.style.colorScheme = theme;
    }

    try {
        window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        // Storage can be unavailable in private browsing contexts.
    }

    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
}

export function useTheme() {
    const theme = useSyncExternalStore(
        subscribe,
        getTheme,
        () => 'light' as const,
    );

    return {
        theme,
        toggleTheme: () => setTheme(getTheme() === 'dark' ? 'light' : 'dark'),
    };
}
