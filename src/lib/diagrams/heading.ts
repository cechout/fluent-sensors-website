// the heading of a row or a band: a mark, then the name, on a line of its own over what it names
//
// it says the line belongs to the drawing rather than to one of the arrows or blocks it crosses, which
// is the one thing a loose bit of grey text cannot say for itself; both engines lay it out through here,
// so a band of a stacked drawing and a row of a time drawing are named the same way

import type { TextLine } from '#lib/diagrams/text.ts';

export const MarkWidth = 3;
export const MarkHeight = 12;
export const MarkGap = 8; // between the mark and the name
export const HeadHeight = 20; // the line a heading takes over what it names
const HeadBaseline = 12;

export interface PlacedHeading {
	mark: { x: number; y: number; width: number; height: number };
	label: TextLine;
}

// x is the left edge of what the heading names, top the line it starts on
export function laidHeading(text: string, x: number, top: number): PlacedHeading {
	const y = top + HeadBaseline;
	return {
		mark: { x, y: y - 10, width: MarkWidth, height: MarkHeight },
		label: { text, x: x + MarkWidth + MarkGap, y }
	};
}
