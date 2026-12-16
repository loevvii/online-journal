import { SketchbookEditor } from '@/components/sketchbook/sketchbook-editor';
import type { DrawingRecord } from '@/types/daybook';

type SketchbookShowProps = {
    drawing: DrawingRecord;
};

export default function SketchbookShow({ drawing }: SketchbookShowProps) {
    return <SketchbookEditor drawing={drawing} />;
}
