import { Head } from '@inertiajs/react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import type { IconName } from '@/components/icons';
import AppLayout from '@/layouts/app-layout';

type PlaceholderPageProps = {
    title: string;
    description: string;
    icon: IconName;
    emptyTitle: string;
    emptyDescription: string;
};

export function PlaceholderPage({
    title,
    description,
    icon,
    emptyTitle,
    emptyDescription,
}: PlaceholderPageProps) {
    return (
        <AppLayout>
            <Head title={title} />
            <div className="flex flex-col gap-6">
                <PageHeader title={title} description={description} />
                <EmptyState
                    icon={icon}
                    title={emptyTitle}
                    description={emptyDescription}
                />
            </div>
        </AppLayout>
    );
}
