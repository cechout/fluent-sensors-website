// the text pieces every diagram layout needs
//
// the wrapping and the width of a string are worked out here and not measured in the browser, so a
// prerendered page carries the finished drawing and nothing moves when the browser gets it; that is why
// the layout has to carry the metrics of the faces the styles draw in

import type { DiagramStyle } from '#lib/diagrams/style.ts';

export interface TextLine {
	text: string;
	x: number;
	y: number; // the baseline
}

// === the metrics of the faces ===

// what a character is worth, as a fraction of the font size, measured over the printable ascii of segoe
// ui variable; the groups are the clusters of the face itself, so every character sits within half a
// tenth of the number its group carries
const Groups: [string, number][] = [
	[" .,:;!|()[]'lijIftrJ1/-", 0.31],
	['szLcxFvyEkaTeSY0123456789', 0.52],
	['PZhnuBKXobpdgqRCV', 0.6],
	['A+GUDHwNOQ', 0.71],
	['mMW', 0.92]
];
const Unknown = 0.6; // anything the groups do not name, which is the middle of the face
const Mono = 0.586; // cascadia mono, the one width it gives every character

// the face and the sizes each style sets; they live here rather than only in diagrams.css because the
// text is laid out before any css reaches it, and a size changed in one place has to change in both
export interface StyleText {
	label: number; // the name of a box or a part
	note: number; // the line under a name, and every other small grey line
	small: number; // the name of an arrow, a mark, a block, a number under a tick
	chip: number; // a sensor chip inside a box
	mono: boolean;
}

export const Styles: Record<DiagramStyle, StyleText> = {
	fluent: { label: 14, note: 12, small: 11, chip: 10, mono: false },
	sketch: { label: 14, note: 12, small: 11, chip: 10, mono: false },
	illustrated: { label: 15, note: 12, small: 11, chip: 10, mono: false },
	schematic: { label: 13, note: 11, small: 11, chip: 10, mono: true }
};

// === the typesetter of one style ===

export interface Typesetter {
	size: StyleText;
	width: (text: string, size: number) => number;
	wrap: (text: string, box: number, size: number) => string[];
	lay: (
		text: string,
		box: number,
		size: number,
		x: number,
		top: number,
		line: number,
		baseline: number
	) => TextLine[];
}

// a layout asks its style for a typesetter once and then works in px: how wide a string is, and which
// lines it breaks into inside a box of a given width
export function typeset(style: DiagramStyle): Typesetter {
	const size = Styles[style];

	const width = (text: string, fontSize: number) => {
		let em = 0;
		for (const char of text) {
			if (size.mono) {
				em += Mono;
				continue;
			}
			const group = Groups.find(([set]) => set.includes(char));
			em += group ? group[1] : Unknown;
		}
		return em * fontSize;
	};

	// a word that does not fit is cut at its camel case humps, so a type name wraps inside its box
	// instead of running out of it; a word without humps is left whole and allowed to overflow
	const pieces = (word: string, box: number, fontSize: number) => {
		if (width(word, fontSize) <= box) return [word];

		const humps = word.split(/(?=[A-Z])/).filter(Boolean);
		if (humps.length < 2) return [word];

		const parts: string[] = [];
		let part = '';
		for (const hump of humps) {
			const next = part + hump;
			if (width(next, fontSize) <= box || !part) part = next;
			else {
				parts.push(part);
				part = hump;
			}
		}
		if (part) parts.push(part);
		return parts;
	};

	// greedy wrap at whole words
	const wrap = (text: string, box: number, fontSize: number) => {
		const lines: string[] = [];
		let line = '';
		for (const word of text.split(' ').flatMap((part) => pieces(part, box, fontSize))) {
			const next = line ? `${line} ${word}` : word;
			if (width(next, fontSize) <= box || !line) {
				line = next;
			} else {
				lines.push(line);
				line = word;
			}
		}
		if (line) lines.push(line);
		return lines;
	};

	return {
		size,
		width,
		wrap,
		// the wrapped lines of a block of text, each on its baseline
		lay: (text, box, fontSize, x, top, line, baseline) =>
			wrap(text, box, fontSize).map((part, index) => ({
				text: part,
				x,
				y: top + index * line + baseline
			}))
	};
}
