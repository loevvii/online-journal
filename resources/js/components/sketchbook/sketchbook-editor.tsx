import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import {
    destroy as deleteDrawing,
    store as storeDrawing,
    update as updateDrawing,
} from '@/actions/App/Http/Controllers/SketchbookController';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Icon } from '@/components/icons';
import AppLayout from '@/layouts/app-layout';
import {
    DRAWING_COLORS,
    DRAWING_HEIGHT,
    DRAWING_WIDTH,
    drawingFilename,
    paintLiveStroke,
    paintStrokes,
    sanitizeStrokes,
    toDrawingPoint,
} from '@/lib/drawings';
import {
    dangerButtonClassName,
    errorTextClassName,
    inputClassName,
    labelClassName,
    primaryButtonClassName,
    secondaryButtonClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import { sketchbook } from '@/routes';
import type {
    DrawingRecord,
    DrawingStroke,
    DrawingTool,
} from '@/types/daybook';

type SketchbookEditorProps = {
    drawing: DrawingRecord | null;
};

const logicalWidth = DRAWING_WIDTH;
const logicalHeight = DRAWING_HEIGHT;

export function SketchbookEditor({ drawing }: SketchbookEditorProps) {
    const titleId = useId();
    const titleErrorId = useId();
    const brushSizeId = useId();
    const drawingId = drawing?.id ?? null;

    const initialTitle = drawing?.title ?? 'Untitled drawing';
    const initialStrokes = sanitizeStrokes(drawing?.strokes ?? []);

    const [title, setTitle] = useState(initialTitle);
    const [strokes, setStrokes] = useState<DrawingStroke[]>(initialStrokes);
    const [redoStack, setRedoStack] = useState<DrawingStroke[]>([]);
    const [tool, setTool] = useState<DrawingTool>('pen');
    const [color, setColor] = useState(DRAWING_COLORS[0]);
    const [brushSize, setBrushSize] = useState(6);
    const [savedTitle, setSavedTitle] = useState(initialTitle);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [clearOpen, setClearOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);

    const titleRef = useRef(title);
    const strokesRef = useRef(strokes);
    const savedTitleRef = useRef(initialTitle);
    const savedStrokesRef = useRef(initialStrokes);

    const containerRef = useRef<HTMLDivElement>(null);
    const baseCanvasRef = useRef<HTMLCanvasElement>(null);
    const liveCanvasRef = useRef<HTMLCanvasElement>(null);
    const activeStrokeRef = useRef<DrawingStroke | null>(null);
    const activePointerIdRef = useRef<number | null>(null);
    const rafRef = useRef<number | null>(null);
    const savingRef = useRef(false);
    const deletingRef = useRef(false);

    titleRef.current = title;
    strokesRef.current = strokes;

    const isDirty = title !== savedTitle || strokes !== savedStrokesRef.current;
    const strokeError =
        errors.strokes ??
        Object.entries(errors).find(
            ([key]) => key === 'strokes' || key.startsWith('strokes.'),
        )?.[1];

    useEffect(() => {
        const nextTitle = drawing?.title ?? 'Untitled drawing';
        const nextStrokes = sanitizeStrokes(drawing?.strokes ?? []);

        titleRef.current = nextTitle;
        strokesRef.current = nextStrokes;
        savedTitleRef.current = nextTitle;
        savedStrokesRef.current = nextStrokes;

        setTitle(nextTitle);
        setSavedTitle(nextTitle);
        setStrokes(nextStrokes);
        setRedoStack([]);
        setErrors({});
        // Only reset when navigating between different drawings.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [drawingId]);

    useEffect(() => {
        const base = baseCanvasRef.current;

        if (base) {
            paintStrokes(base, strokes);
        }
    }, [strokes]);

    useEffect(() => {
        const container = containerRef.current;
        const base = baseCanvasRef.current;
        const live = liveCanvasRef.current;

        if (!container || !base || !live) {
            return;
        }

        function resize() {
            if (!container || !base || !live) {
                return;
            }

            const width = Math.max(1, container.clientWidth);
            const height = Math.max(1, container.clientHeight);
            const dpr = Math.min(window.devicePixelRatio || 1, 3);
            const backingWidth = Math.max(1, Math.round(width * dpr));
            const backingHeight = Math.max(1, Math.round(height * dpr));

            if (base.width !== backingWidth || base.height !== backingHeight) {
                base.width = backingWidth;
                base.height = backingHeight;
                live.width = backingWidth;
                live.height = backingHeight;
                paintStrokes(base, strokesRef.current);
                paintLiveStroke(live, null);
            }
        }

        resize();

        const observer = new ResizeObserver(resize);
        observer.observe(container);
        window.addEventListener('resize', resize);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', resize);
        };
    }, []);

    useEffect(() => {
        return () => {
            if (rafRef.current !== null) {
                window.cancelAnimationFrame(rafRef.current);
            }
        };
    }, []);

    useEffect(() => {
        function handleBeforeUnload(event: BeforeUnloadEvent) {
            if (savingRef.current || deletingRef.current) {
                return;
            }

            if (
                titleRef.current !== savedTitleRef.current ||
                strokesRef.current !== savedStrokesRef.current
            ) {
                event.preventDefault();
                event.returnValue = '';
            }
        }

        window.addEventListener('beforeunload', handleBeforeUnload);

        const removeBeforeListener = router.on('before', () => {
            if (savingRef.current || deletingRef.current) {
                return;
            }

            if (
                titleRef.current === savedTitleRef.current &&
                strokesRef.current === savedStrokesRef.current
            ) {
                return;
            }

            const shouldLeave = window.confirm(
                'You have unsaved changes. Leave this drawing?',
            );

            if (!shouldLeave) {
                return false;
            }

            savedTitleRef.current = titleRef.current;
            savedStrokesRef.current = strokesRef.current;
            setSavedTitle(titleRef.current);
        });

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            removeBeforeListener();
        };
    }, []);

    function clearLiveCanvas() {
        const live = liveCanvasRef.current;

        if (live) {
            paintLiveStroke(live, null);
        }
    }

    function scheduleLiveRender() {
        if (rafRef.current !== null) {
            return;
        }

        rafRef.current = window.requestAnimationFrame(() => {
            rafRef.current = null;
            const live = liveCanvasRef.current;

            if (live) {
                paintLiveStroke(live, activeStrokeRef.current);
            }
        });
    }

    function pointFromClient(
        clientX: number,
        clientY: number,
    ): [number, number] | null {
        const canvas = liveCanvasRef.current;

        if (!canvas) {
            return null;
        }

        const rect = canvas.getBoundingClientRect();

        if (rect.width <= 0 || rect.height <= 0) {
            return null;
        }

        return toDrawingPoint(clientX, clientY, rect);
    }

    function handlePointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
        if (event.pointerType === 'mouse' && event.button !== 0) {
            return;
        }

        const point = pointFromClient(event.clientX, event.clientY);

        if (!point) {
            return;
        }

        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        activePointerIdRef.current = event.pointerId;
        activeStrokeRef.current = {
            tool,
            color,
            size: brushSize,
            points: [point],
        };
        scheduleLiveRender();
    }

    function handlePointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
        const activeStroke = activeStrokeRef.current;

        if (!activeStroke || activePointerIdRef.current !== event.pointerId) {
            return;
        }

        event.preventDefault();

        const nativeEvent = event.nativeEvent;
        const coalescedEvents =
            typeof nativeEvent.getCoalescedEvents === 'function'
                ? nativeEvent.getCoalescedEvents()
                : [nativeEvent];
        const canvas = liveCanvasRef.current;

        if (!canvas) {
            return;
        }

        const rect = canvas.getBoundingClientRect();

        if (rect.width <= 0 || rect.height <= 0) {
            return;
        }

        for (const coalescedEvent of coalescedEvents) {
            if (activeStroke.points.length >= 2000) {
                break;
            }

            activeStroke.points.push(
                toDrawingPoint(
                    coalescedEvent.clientX,
                    coalescedEvent.clientY,
                    rect,
                ),
            );
        }

        scheduleLiveRender();
    }

    function finishStroke(event: ReactPointerEvent<HTMLCanvasElement>) {
        const activeStroke = activeStrokeRef.current;

        if (!activeStroke || activePointerIdRef.current !== event.pointerId) {
            return;
        }

        const point = pointFromClient(event.clientX, event.clientY);

        if (point && activeStroke.points.length < 2000) {
            activeStroke.points.push(point);
        }

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }

        activeStrokeRef.current = null;
        activePointerIdRef.current = null;

        if (rafRef.current !== null) {
            window.cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }

        clearLiveCanvas();

        if (activeStroke.points.length === 0) {
            return;
        }

        if (strokesRef.current.length >= 500) {
            setErrors({
                strokes: 'A drawing may not contain more than 500 strokes.',
            });

            return;
        }

        setStrokes((previous) => [...previous, activeStroke]);
        setRedoStack([]);
        setErrors((previous) => {
            const next = { ...previous };
            delete next.strokes;

            return next;
        });
    }

    function cancelStroke(event: ReactPointerEvent<HTMLCanvasElement>) {
        if (activePointerIdRef.current !== event.pointerId) {
            return;
        }

        activeStrokeRef.current = null;
        activePointerIdRef.current = null;

        if (rafRef.current !== null) {
            window.cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }

        clearLiveCanvas();
    }

    function handleUndo() {
        if (strokes.length === 0) {
            return;
        }

        const lastStroke = strokes[strokes.length - 1];
        setStrokes(strokes.slice(0, -1));
        setRedoStack((previous) => [...previous, lastStroke]);
    }

    function handleRedo() {
        if (redoStack.length === 0) {
            return;
        }

        const nextStroke = redoStack[redoStack.length - 1];
        setRedoStack(redoStack.slice(0, -1));
        setStrokes((previous) => [...previous, nextStroke]);
    }

    function handleClear() {
        activeStrokeRef.current = null;
        activePointerIdRef.current = null;
        clearLiveCanvas();
        setStrokes([]);
        setRedoStack([]);
        setClearOpen(false);
    }

    function handleExport() {
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = logicalWidth * 2;
        exportCanvas.height = logicalHeight * 2;
        paintStrokes(exportCanvas, strokesRef.current, {
            background: '#ffffff',
        });

        const link = document.createElement('a');
        link.href = exportCanvas.toDataURL('image/png');
        link.download = drawingFilename(titleRef.current);
        document.body.appendChild(link);
        link.click();
        link.remove();
    }

    function handleSave() {
        if (savingRef.current || deletingRef.current) {
            return;
        }

        const trimmedTitle = title.trim();

        if (trimmedTitle === '') {
            setErrors({ title: 'A drawing title is required.' });

            return;
        }

        const payload = {
            title: trimmedTitle,
            strokes: strokesRef.current,
        };

        savingRef.current = true;
        setSaving(true);

        const options = {
            preserveScroll: true,
            preserveState: drawing !== null,
            onSuccess: () => {
                savedTitleRef.current = trimmedTitle;
                savedStrokesRef.current = strokesRef.current;
                setSavedTitle(trimmedTitle);
                setErrors({});
            },
            onError: (validationErrors: Record<string, string>) => {
                setErrors(validationErrors);
            },
            onFinish: () => {
                savingRef.current = false;
                setSaving(false);
            },
        };

        if (drawing) {
            router.patch(updateDrawing.url(drawing.id), payload, options);
        } else {
            router.post(storeDrawing.url(), payload, options);
        }
    }

    function handleDelete() {
        if (!drawing || deletingRef.current) {
            return;
        }

        deletingRef.current = true;
        setDeleting(true);

        router.delete(deleteDrawing.url(drawing.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setDeleteOpen(false),
            onFinish: () => {
                deletingRef.current = false;
                setDeleting(false);
            },
        });
    }

    return (
        <AppLayout>
            <Head
                title={
                    drawing ? `${drawing.title} - Sketchbook` : 'New drawing'
                }
            />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href={sketchbook()}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:text-stone-400 dark:hover:text-stone-100"
                    >
                        <Icon name="chevronLeft" className="size-4" />
                        <span>Gallery</span>
                    </Link>

                    <div className="flex flex-wrap items-center gap-2">
                        {drawing && (
                            <button
                                type="button"
                                onClick={() => setDeleteOpen(true)}
                                className={dangerButtonClassName}
                            >
                                <Icon name="trash" className="size-4" />
                                <span>Delete</span>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={handleExport}
                            className={secondaryButtonClassName}
                        >
                            Export PNG
                        </button>
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={saving}
                            className={primaryButtonClassName}
                        >
                            {saving ? 'Saving…' : 'Save drawing'}
                        </button>
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor={titleId} className={labelClassName}>
                        Drawing title
                    </label>
                    <input
                        id={titleId}
                        type="text"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Untitled drawing"
                        maxLength={255}
                        aria-invalid={Boolean(errors.title)}
                        aria-describedby={
                            errors.title ? titleErrorId : undefined
                        }
                        className={cn(
                            inputClassName,
                            'text-base font-semibold',
                        )}
                    />
                    {errors.title && (
                        <p
                            id={titleErrorId}
                            role="alert"
                            className={errorTextClassName}
                        >
                            {errors.title}
                        </p>
                    )}
                </div>

                <section className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                    <div className="flex flex-wrap items-center gap-3">
                        <div
                            className="flex items-center gap-1.5"
                            role="group"
                            aria-label="Drawing tool"
                        >
                            <button
                                type="button"
                                aria-pressed={tool === 'pen'}
                                onClick={() => setTool('pen')}
                                className={cn(
                                    secondaryButtonClassName,
                                    'px-3',
                                    tool === 'pen' &&
                                        'border-stone-900 bg-stone-900 text-white hover:bg-stone-800 dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300',
                                )}
                            >
                                Pen
                            </button>
                            <button
                                type="button"
                                aria-pressed={tool === 'eraser'}
                                onClick={() => setTool('eraser')}
                                className={cn(
                                    secondaryButtonClassName,
                                    'px-3',
                                    tool === 'eraser' &&
                                        'border-stone-900 bg-stone-900 text-white hover:bg-stone-800 dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300',
                                )}
                            >
                                Eraser
                            </button>
                        </div>

                        <div
                            className="flex flex-wrap items-center gap-1.5"
                            role="group"
                            aria-label="Drawing color"
                        >
                            {DRAWING_COLORS.map((paletteColor) => {
                                const selected = color === paletteColor;

                                return (
                                    <button
                                        key={paletteColor}
                                        type="button"
                                        aria-label={`Color ${paletteColor}`}
                                        aria-pressed={selected}
                                        onClick={() => setColor(paletteColor)}
                                        className={cn(
                                            'flex size-9 items-center justify-center rounded-full border-2 transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500',
                                            selected
                                                ? 'scale-110 border-stone-900 dark:border-stone-100'
                                                : 'border-transparent hover:scale-105',
                                        )}
                                        style={{
                                            backgroundColor: paletteColor,
                                        }}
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
                            <input
                                type="color"
                                value={color}
                                onChange={(event) =>
                                    setColor(event.target.value)
                                }
                                aria-label="Custom color"
                                className="h-10 w-11 cursor-pointer rounded-lg border border-stone-200 bg-white p-1 dark:border-stone-700 dark:bg-stone-950"
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <label
                                htmlFor={brushSizeId}
                                className="text-xs font-medium text-stone-600 dark:text-stone-400"
                            >
                                Brush
                            </label>
                            <input
                                id={brushSizeId}
                                type="range"
                                min={1}
                                max={40}
                                step={1}
                                value={brushSize}
                                onChange={(event) =>
                                    setBrushSize(Number(event.target.value))
                                }
                                className="h-10 w-28 cursor-pointer accent-stone-900 dark:accent-stone-100"
                            />
                            <span className="min-w-8 text-xs font-semibold text-stone-700 dark:text-stone-300">
                                {brushSize}px
                            </span>
                        </div>

                        <div className="ml-auto flex flex-wrap items-center gap-1.5">
                            <button
                                type="button"
                                onClick={handleUndo}
                                disabled={strokes.length === 0}
                                className={cn(secondaryButtonClassName, 'px-3')}
                            >
                                Undo
                            </button>
                            <button
                                type="button"
                                onClick={handleRedo}
                                disabled={redoStack.length === 0}
                                className={cn(secondaryButtonClassName, 'px-3')}
                            >
                                Redo
                            </button>
                            <button
                                type="button"
                                onClick={() => setClearOpen(true)}
                                disabled={strokes.length === 0}
                                className={cn(secondaryButtonClassName, 'px-3')}
                            >
                                Clear
                            </button>
                        </div>
                    </div>

                    <div
                        ref={containerRef}
                        className="relative mx-auto aspect-[4/3] w-full max-w-4xl overflow-hidden rounded-lg border border-stone-200 bg-white dark:border-stone-800"
                    >
                        <canvas
                            ref={baseCanvasRef}
                            className="pointer-events-none absolute inset-0 h-full w-full"
                            aria-hidden="true"
                        />
                        <canvas
                            ref={liveCanvasRef}
                            role="img"
                            aria-label="Drawing canvas"
                            className="absolute inset-0 h-full w-full cursor-crosshair touch-none select-none"
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={finishStroke}
                            onPointerCancel={cancelStroke}
                            onContextMenu={(event) => event.preventDefault()}
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    className="size-3 rounded-full border border-stone-300 dark:border-stone-600"
                                    style={{ backgroundColor: color }}
                                    aria-hidden="true"
                                />
                                {tool === 'pen' ? 'Pen' : 'Eraser'} ·{' '}
                                {brushSize}px
                            </span>
                            <span>
                                {drawing
                                    ? isDirty
                                        ? 'Unsaved changes'
                                        : 'Saved'
                                    : isDirty
                                      ? 'Unsaved changes'
                                      : 'New drawing'}
                            </span>
                        </div>
                        {strokeError && (
                            <p role="alert" className={errorTextClassName}>
                                {strokeError}
                            </p>
                        )}
                    </div>
                </section>
            </div>

            <ConfirmDialog
                open={clearOpen}
                title="Clear canvas"
                description="Clear the entire canvas? This cannot be undone, and you will need to save to persist the change."
                confirmLabel="Clear canvas"
                onConfirm={handleClear}
                onClose={() => setClearOpen(false)}
            />

            <ConfirmDialog
                open={deleteOpen}
                title="Delete drawing"
                description={`Delete "${title.trim() || 'Untitled drawing'}"? This cannot be undone.`}
                processing={deleting}
                onConfirm={handleDelete}
                onClose={() => {
                    if (!deleting) {
                        setDeleteOpen(false);
                    }
                }}
            />
        </AppLayout>
    );
}
