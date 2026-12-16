import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

type RichTextEditorProps = {
    value: string;
    onChange: (html: string) => void;
    onBlur?: () => void;
    placeholder?: string;
    className?: string;
};

type ToolbarButton = {
    label: string;
    title: string;
    command: string;
    argument?: string;
};

const blockButtons: ToolbarButton[] = [
    { label: 'P', title: 'Paragraph', command: 'formatBlock', argument: 'p' },
    { label: 'H1', title: 'Heading 1', command: 'formatBlock', argument: 'h1' },
    { label: 'H2', title: 'Heading 2', command: 'formatBlock', argument: 'h2' },
    { label: 'H3', title: 'Heading 3', command: 'formatBlock', argument: 'h3' },
];

const inlineButtons: ToolbarButton[] = [
    { label: 'B', title: 'Bold', command: 'bold' },
    { label: 'I', title: 'Italic', command: 'italic' },
    { label: 'U', title: 'Underline', command: 'underline' },
];

const listButtons: ToolbarButton[] = [
    {
        label: '• List',
        title: 'Bullet list',
        command: 'insertUnorderedList',
    },
    {
        label: '1. List',
        title: 'Numbered list',
        command: 'insertOrderedList',
    },
];

const toolbarButtonClassName =
    'inline-flex min-h-9 min-w-9 items-center justify-center rounded-md px-2 text-xs font-medium text-stone-600 transition-colors hover:bg-white hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-500 disabled:cursor-not-allowed disabled:opacity-50 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-stone-100';

export function RichTextEditor({
    value,
    onChange,
    onBlur,
    placeholder = 'Start writing…',
    className,
}: RichTextEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null);
    const lastEmittedRef = useRef<string | null>(null);

    useEffect(() => {
        const editor = editorRef.current;

        if (editor && lastEmittedRef.current !== value) {
            editor.innerHTML = value;
            lastEmittedRef.current = value;
        }
    }, [value]);

    function syncContent() {
        const editor = editorRef.current;

        if (!editor) {
            return;
        }

        const html = editor.innerHTML;
        lastEmittedRef.current = html;
        onChange(html);
    }

    function runCommand(command: string, argument?: string) {
        const editor = editorRef.current;

        if (!editor) {
            return;
        }

        editor.focus();
        document.execCommand(command, false, argument);
        syncContent();
    }

    function insertLink() {
        const editor = editorRef.current;

        if (!editor) {
            return;
        }

        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
            window.alert('Select some text first to add a link.');

            return;
        }

        const raw = window.prompt('Enter a link URL');

        if (!raw) {
            return;
        }

        const trimmed = raw.trim();

        if (trimmed === '') {
            return;
        }

        const url = /^(https?:\/\/|mailto:)/i.test(trimmed)
            ? trimmed
            : `https://${trimmed}`;

        editor.focus();
        document.execCommand('createLink', false, url);

        editor.querySelectorAll('a').forEach((anchor) => {
            anchor.setAttribute('target', '_blank');
            anchor.setAttribute('rel', 'noopener noreferrer');
        });

        syncContent();
    }

    return (
        <div className={cn('flex min-w-0 flex-col', className)}>
            <div
                role="toolbar"
                aria-label="Text formatting"
                className="flex flex-wrap items-center gap-1 rounded-t-lg border border-b-0 border-stone-200 bg-stone-50 p-1.5 dark:border-stone-800 dark:bg-stone-950/60"
            >
                {blockButtons.map((button) => (
                    <button
                        key={button.argument}
                        type="button"
                        title={button.title}
                        aria-label={button.title}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() =>
                            runCommand(button.command, button.argument)
                        }
                        className={toolbarButtonClassName}
                    >
                        {button.label}
                    </button>
                ))}

                <span
                    className="mx-1 h-5 w-px bg-stone-200 dark:bg-stone-700"
                    aria-hidden="true"
                />

                {inlineButtons.map((button) => (
                    <button
                        key={button.command}
                        type="button"
                        title={button.title}
                        aria-label={button.title}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => runCommand(button.command)}
                        className={toolbarButtonClassName}
                    >
                        {button.label}
                    </button>
                ))}

                <span
                    className="mx-1 h-5 w-px bg-stone-200 dark:bg-stone-700"
                    aria-hidden="true"
                />

                {listButtons.map((button) => (
                    <button
                        key={button.command}
                        type="button"
                        title={button.title}
                        aria-label={button.title}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => runCommand(button.command)}
                        className={toolbarButtonClassName}
                    >
                        {button.label}
                    </button>
                ))}

                <button
                    type="button"
                    title="Insert link"
                    aria-label="Insert link"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={insertLink}
                    className={toolbarButtonClassName}
                >
                    Link
                </button>
            </div>

            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                role="textbox"
                aria-multiline="true"
                aria-label="Note content"
                data-placeholder={placeholder}
                onInput={syncContent}
                onBlur={onBlur}
                className="rich-text min-h-64 w-full rounded-b-lg border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 focus-visible:border-stone-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-400 sm:min-h-80 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100 dark:focus-visible:border-stone-500 dark:focus-visible:outline-stone-500"
            />
        </div>
    );
}
