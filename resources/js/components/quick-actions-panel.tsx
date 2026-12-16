import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { QuickNoteWidget } from '@/components/quick-note-widget';
import { QuickTaskWidget } from '@/components/quick-task-widget';
import { cn } from '@/lib/utils';
import type { TodoListOption } from '@/types/daybook';

type QuickTab = 'note' | 'task';

type QuickActionsPanelProps = {
    todoLists: TodoListOption[];
};

const tabs: {
    id: QuickTab;
    label: string;
    description: string;
}[] = [
    {
        id: 'note',
        label: 'Quick note',
        description: 'Capture a thought before it slips away.',
    },
    {
        id: 'task',
        label: 'Quick task',
        description: 'Add something to your to-do list.',
    },
];

export function QuickActionsPanel({ todoLists }: QuickActionsPanelProps) {
    const [activeTab, setActiveTab] = useState<QuickTab>('note');
    const tabRefs = useRef<Record<QuickTab, HTMLButtonElement | null>>({
        note: null,
        task: null,
    });

    const activeTabMeta = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

    function selectTab(tab: QuickTab, focus = false) {
        setActiveTab(tab);

        if (focus) {
            tabRefs.current[tab]?.focus();
        }
    }

    function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
            event.preventDefault();
            selectTab(activeTab === 'note' ? 'task' : 'note', true);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
            event.preventDefault();
            selectTab(activeTab === 'note' ? 'task' : 'note', true);
        } else if (event.key === 'Home') {
            event.preventDefault();
            selectTab('note', true);
        } else if (event.key === 'End') {
            event.preventDefault();
            selectTab('task', true);
        }
    }

    return (
        <section className="flex min-w-0 flex-col rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
            <div
                role="tablist"
                aria-label="Quick actions"
                className="grid grid-cols-2 gap-1 rounded-lg bg-stone-100 p-1 dark:bg-stone-800"
            >
                {tabs.map((tab) => {
                    const active = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            ref={(element) => {
                                tabRefs.current[tab.id] = element;
                            }}
                            id={`quick-tab-${tab.id}`}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            aria-controls={`quick-panel-${tab.id}`}
                            tabIndex={active ? 0 : -1}
                            onClick={() => selectTab(tab.id)}
                            onKeyDown={handleTabKeyDown}
                            className={cn(
                                'min-h-10 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500',
                                active
                                    ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-900 dark:text-stone-100'
                                    : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100',
                            )}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <p className="mt-3 text-xs leading-5 text-stone-500 dark:text-stone-400">
                {activeTabMeta.description}
            </p>

            <div
                id="quick-panel-note"
                role="tabpanel"
                aria-labelledby="quick-tab-note"
                hidden={activeTab !== 'note'}
                className={cn(
                    'mt-3 min-w-0',
                    activeTab === 'note' ? 'flex flex-col' : 'hidden',
                )}
            >
                <QuickNoteWidget />
            </div>

            <div
                id="quick-panel-task"
                role="tabpanel"
                aria-labelledby="quick-tab-task"
                hidden={activeTab !== 'task'}
                className={cn(
                    'mt-3 min-w-0',
                    activeTab === 'task' ? 'flex flex-col' : 'hidden',
                )}
            >
                <QuickTaskWidget todoLists={todoLists} />
            </div>
        </section>
    );
}
