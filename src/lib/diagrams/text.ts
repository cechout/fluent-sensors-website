// the text pieces every diagram layout needs
//
// the wrapping is done here and not measured in the browser, so a prerendered page carries the finished
// drawing; the character budgets come from the face and the size the style draws in

import type { DiagramStyle } from '#lib/diagrams/style.ts';

export interface TextLine {
	text: string;
	x: number;
	y: number; // the baseline
}

// in px per character, by the size the text is set at; a proportional face has no one width, so the
// number is an average over a line, and an all caps label is far wider per character than a mixed case
// one, which is the case the average is set for; a single word without camel humps is left whole either
// way, only a label of several words wraps a line earlier for it
export interface CharBudget {
	label: number; // the name of a box or a part, 14px
	note: number; // the line under a name and every other small grey line, 12px
	small: number; // the name of an arrow, a mark, a block, a number under a tick, 11px
	chip: number; // a sensor chip inside a box, 10px
}

// the schematic style sets every size one step smaller and draws in cascadia mono, which is 0.586 of
// the size at every size; a monospace budget is not an average but the character width itself, so it
// holds for any string
export const Budget: Record<DiagramStyle, CharBudget> = {
	fluent: { label: 7.8, note: 6.1, small: 6.1, chip: 5.3 },
	sketch: { label: 7.8, note: 6.1, small: 6.1, chip: 5.3 },
	illustrated: { label: 8.4, note: 6.1, small: 6.1, chip: 5.3 }, // labels a size larger
	schematic: { label: 7.7, note: 6.5, small: 6.5, chip: 5.9 }
};

// a word that does not fit is cut at its camel case humps, so a type name wraps inside its box instead
// of running out of it; a word without humps is left whole and allowed to overflow
function pieces(word: string, chars: number) {
	if (word.length <= chars) return [word];

	const humps = word.split(/(?=[A-Z])/).filter(Boolean);
	if (humps.length < 2) return [word];

	const parts: string[] = [];
	let part = '';
	for (const hump of humps) {
		const next = part + hump;
		if (next.length <= chars || !part) part = next;
		else {
			parts.push(part);
			part = hump;
		}
	}
	if (part) parts.push(part);
	return parts;
}

// greedy wrap at whole words
export function wrap(text: string, chars: number) {
	const lines: string[] = [];
	let line = '';
	for (const word of text.split(' ').flatMap((part) => pieces(part, chars))) {
		const next = line ? `${line} ${word}` : word;
		if (next.length <= chars || !line) {
			line = next;
		} else {
			lines.push(line);
			line = word;
		}
	}
	if (line) lines.push(line);
	return lines;
}

// the wrapped lines of a block of text, each on its baseline
export function lay(
	text: string,
	chars: number,
	x: number,
	top: number,
	line: number,
	baseline: number
) {
	return wrap(text, chars).map((part, index) => ({
		text: part,
		x,
		y: top + index * line + baseline
	}));
}
