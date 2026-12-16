import { useEffect, useRef } from 'react';
import { paintStrokes, sanitizeStrokes } from '@/lib/drawings';

type DrawingPreviewProps = {
    strokes: unknown;
};

export function DrawingPreview({ strokes }: DrawingPreviewProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;

        if (!canvas || !container) {
            return;
        }

        function render() {
            if (!canvas || !container) {
                return;
            }

            const width = Math.max(1, container.clientWidth);
            const height = Math.max(1, container.clientHeight);
            const dpr = Math.min(window.devicePixelRatio || 1, 3);

            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            paintStrokes(canvas, sanitizeStrokes(strokes));
        }

        render();

        const observer = new ResizeObserver(render);
        observer.observe(container);

        return () => observer.disconnect();
    }, [strokes]);

    return (
        <div
            ref={containerRef}
            className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-stone-200 bg-white dark:border-stone-800"
        >
            <canvas
                ref={canvasRef}
                className="h-full w-full"
                aria-hidden="true"
            />
        </div>
    );
}
