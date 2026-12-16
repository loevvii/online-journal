import type { DrawingPoint, DrawingStroke, DrawingTool } from '@/types/daybook';

export const DRAWING_WIDTH = 1000;
export const DRAWING_HEIGHT = 750;

export const DRAWING_COLORS = [
    '#1c1917',
    '#ef4444',
    '#f97316',
    '#eab308',
    '#22c55e',
    '#0ea5e9',
    '#8b5cf6',
    '#ec4899',
];

function clamp(value: number, minimum: number, maximum: number): number {
    return Math.min(maximum, Math.max(minimum, value));
}

/**
 * Defensively normalize stored stroke data so malformed records cannot break the canvas.
 */
export function sanitizeStrokes(input: unknown): DrawingStroke[] {
    if (!Array.isArray(input)) {
        return [];
    }

    const strokes: DrawingStroke[] = [];
    let totalPoints = 0;

    for (const rawStroke of input) {
        if (rawStroke === null || typeof rawStroke !== 'object') {
            continue;
        }

        const stroke = rawStroke as Record<string, unknown>;
        const tool = stroke.tool;

        if (tool !== 'pen' && tool !== 'eraser') {
            continue;
        }

        const rawColor = typeof stroke.color === 'string' ? stroke.color : '';
        const color = /^#[0-9A-Fa-f]{6}$/.test(rawColor) ? rawColor : '#1c1917';
        const rawSize = Number(stroke.size);
        const size = Number.isFinite(rawSize) ? clamp(rawSize, 1, 200) : 4;

        if (!Array.isArray(stroke.points)) {
            continue;
        }

        const points: DrawingPoint[] = [];

        for (const rawPoint of stroke.points) {
            if (!Array.isArray(rawPoint) || rawPoint.length < 2) {
                continue;
            }

            const x = Number(rawPoint[0]);
            const y = Number(rawPoint[1]);

            if (!Number.isFinite(x) || !Number.isFinite(y)) {
                continue;
            }

            points.push([
                clamp(x, 0, DRAWING_WIDTH),
                clamp(y, 0, DRAWING_HEIGHT),
            ]);

            if (points.length >= 2000) {
                break;
            }
        }

        if (points.length === 0) {
            continue;
        }

        if (totalPoints + points.length > 20000) {
            break;
        }

        totalPoints += points.length;

        strokes.push({
            tool: tool as DrawingTool,
            color,
            size,
            points,
        });

        if (strokes.length >= 500) {
            break;
        }
    }

    return strokes;
}

function drawStroke(
    context: CanvasRenderingContext2D,
    stroke: DrawingStroke,
    live: boolean,
): void {
    const isEraser = stroke.tool === 'eraser';

    context.save();

    if (isEraser) {
        if (live) {
            // The live overlay sits above the base canvas on a white surface.
            context.globalCompositeOperation = 'source-over';
            context.strokeStyle = '#ffffff';
            context.fillStyle = '#ffffff';
        } else {
            context.globalCompositeOperation = 'destination-out';
            context.strokeStyle = '#000000';
            context.fillStyle = '#000000';
        }
    } else {
        context.globalCompositeOperation = 'source-over';
        context.strokeStyle = stroke.color;
        context.fillStyle = stroke.color;
    }

    context.lineWidth = stroke.size;
    context.lineCap = 'round';
    context.lineJoin = 'round';

    const points = stroke.points;

    if (points.length === 0) {
        context.restore();

        return;
    }

    if (points.length === 1) {
        context.beginPath();
        context.arc(
            points[0][0],
            points[0][1],
            Math.max(0.5, stroke.size / 2),
            0,
            Math.PI * 2,
        );
        context.fill();
        context.restore();

        return;
    }

    context.beginPath();
    context.moveTo(points[0][0], points[0][1]);

    for (let index = 1; index < points.length - 1; index++) {
        const current = points[index];
        const next = points[index + 1];
        const midX = (current[0] + next[0]) / 2;
        const midY = (current[1] + next[1]) / 2;

        context.quadraticCurveTo(current[0], current[1], midX, midY);
    }

    const lastPoint = points[points.length - 1];
    context.lineTo(lastPoint[0], lastPoint[1]);
    context.stroke();
    context.restore();
}

export function drawStrokes(
    context: CanvasRenderingContext2D,
    strokes: DrawingStroke[],
): void {
    for (const stroke of strokes) {
        drawStroke(context, stroke, false);
    }
}

export function applyCanvasLogicalTransform(
    canvas: HTMLCanvasElement,
): CanvasRenderingContext2D | null {
    const context = canvas.getContext('2d');

    if (!context) {
        return null;
    }

    const scaleX = canvas.width / DRAWING_WIDTH;
    const scaleY = canvas.height / DRAWING_HEIGHT;

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.setTransform(scaleX, 0, 0, scaleY, 0, 0);

    return context;
}

export function paintStrokes(
    canvas: HTMLCanvasElement,
    strokes: DrawingStroke[],
    options: { background?: string } = {},
): void {
    const context = canvas.getContext('2d');

    if (!context) {
        return;
    }

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);

    if (options.background) {
        context.fillStyle = options.background;
        context.fillRect(0, 0, canvas.width, canvas.height);
    }

    const scaleX = canvas.width / DRAWING_WIDTH;
    const scaleY = canvas.height / DRAWING_HEIGHT;
    context.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    drawStrokes(context, strokes);
    context.setTransform(1, 0, 0, 1, 0, 0);
}

export function paintLiveStroke(
    canvas: HTMLCanvasElement,
    stroke: DrawingStroke | null,
): void {
    const context = canvas.getContext('2d');

    if (!context) {
        return;
    }

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);

    if (!stroke) {
        return;
    }

    const scaleX = canvas.width / DRAWING_WIDTH;
    const scaleY = canvas.height / DRAWING_HEIGHT;
    context.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    drawStroke(context, stroke, true);
    context.setTransform(1, 0, 0, 1, 0, 0);
}

export function drawingFilename(title: string): string {
    const base = title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '');

    return `${base || 'drawing'}.png`;
}

export function toDrawingPoint(
    clientX: number,
    clientY: number,
    rect: DOMRect,
): DrawingPoint {
    const x = ((clientX - rect.left) / rect.width) * DRAWING_WIDTH;
    const y = ((clientY - rect.top) / rect.height) * DRAWING_HEIGHT;

    return [clamp(x, 0, DRAWING_WIDTH), clamp(y, 0, DRAWING_HEIGHT)];
}
