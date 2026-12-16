import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

const foundation = [
    {
        title: 'Laravel',
        description:
            'Server-side routing with PostgreSQL persistence and database-backed sessions, cache, and queues.',
    },
    {
        title: 'React + TypeScript',
        description:
            'Type-safe components rendered client-side through Inertia.js and bundled with Vite.',
    },
    {
        title: 'Tailwind CSS',
        description:
            'Utility-first styling on a responsive, mobile-friendly application shell.',
    },
];

export default function Home() {
    return (
        <AppLayout>
            <Head title="Home" />

            <section className="flex max-w-3xl flex-col gap-8">
                <div className="flex flex-col gap-4">
                    <p className="text-xs font-semibold tracking-[0.2em] text-emerald-700 uppercase dark:text-emerald-400">
                        Virtual Journal
                    </p>
                    <h1 className="text-4xl font-semibold tracking-tight text-balance text-stone-900 sm:text-5xl dark:text-stone-50">
                        A calm space to write, plan, and reflect.
                    </h1>
                    <p className="max-w-2xl text-base leading-7 text-stone-600 sm:text-lg sm:leading-8 dark:text-stone-400">
                        Your journal, to-do lists, habits, and sketches will
                        live here in one focused workspace.
                    </p>
                </div>

                <div className="grid gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:grid-cols-3 sm:p-6 dark:border-stone-800 dark:bg-stone-900">
                    {foundation.map((item) => (
                        <div key={item.title} className="flex flex-col gap-1.5">
                            <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                {item.title}
                            </h2>
                            <p className="text-sm leading-6 text-stone-600 dark:text-stone-400">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </AppLayout>
    );
}
